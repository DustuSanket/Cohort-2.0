import { useDispatch } from "react-redux";
import {
  setWishlist,
  setWishlistLoading,
  setWishlistTogglingId,
  setWishlistError,
} from "../states/wishlist.slice.js";
import {
  getWishlist,
  toggleWishlistItem,
  removeWishlistItem,
  moveWishlistItemToCart,
} from "../services/wishlist.api.js";
import { useCart } from "../../cart/hooks/useCart.js";

export function useWishlist() {
  const dispatch = useDispatch();
  const { handleGetCart } = useCart();

  const handleGetWishlist = async () => {
    try {
      dispatch(setWishlistLoading(true));
      dispatch(setWishlistError(null));
      const data = await getWishlist();
      dispatch(setWishlist(data.wishlist));
      return true;
    } catch (err) {
      dispatch(
        setWishlistError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setWishlistLoading(false));
    }
  };

  const handleToggleWishlist = async (productId, variantId = null) => {
    try {
      dispatch(setWishlistError(null));
      dispatch(setWishlistTogglingId(productId));
      const data = await toggleWishlistItem(productId, variantId);
      dispatch(setWishlist(data.wishlist));
      return data.action; // "added" | "removed"
    } catch (err) {
      dispatch(
        setWishlistError(err?.response?.data || { message: err.message }),
      );
      return null;
    } finally {
      dispatch(setWishlistTogglingId(null));
    }
  };

  const handleRemoveWishlistItem = async (itemId) => {
    try {
      dispatch(setWishlistError(null));
      dispatch(setWishlistTogglingId(itemId));
      const data = await removeWishlistItem(itemId);
      dispatch(setWishlist(data.wishlist));
      return true;
    } catch (err) {
      dispatch(
        setWishlistError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setWishlistTogglingId(null));
    }
  };

  const handleMoveToCart = async (itemId) => {
    try {
      dispatch(setWishlistError(null));
      dispatch(setWishlistTogglingId(itemId));
      const data = await moveWishlistItemToCart(itemId);
      dispatch(setWishlist(data.wishlist));
      await handleGetCart();
      return true;
    } catch (err) {
      dispatch(
        setWishlistError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setWishlistTogglingId(null));
    }
  };

  return {
    handleGetWishlist,
    handleToggleWishlist,
    handleRemoveWishlistItem,
    handleMoveToCart,
  };
}
