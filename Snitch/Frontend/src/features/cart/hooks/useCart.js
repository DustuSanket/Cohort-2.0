import { useDispatch } from "react-redux";
import {
  setCart,
  setLoading,
  setError,
  setUpdatingItemId,
} from "../states/cart.slice.js";
import {
  addToCart,
  getCart,
  updateQuantity,
  removeCartItem,
} from "../services/cart.api.js";

export function useCart() {
  const dispatch = useDispatch();

  const handleAddToCart = async (slug, variantId, quantity = 1) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await addToCart(slug, variantId, quantity);
      dispatch(setCart(data.cart));
      return true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetCart = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await getCart();
      dispatch(setCart(data.cart));
      return true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUpdateQuantity = async (itemId, payload) => {
    try {
      dispatch(setError(null));
      dispatch(setUpdatingItemId(itemId));
      const data = await updateQuantity(itemId, payload);
      dispatch(setCart(data.cart));
      return true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setUpdatingItemId(null));
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      dispatch(setError(null));
      dispatch(setUpdatingItemId(itemId));
      const data = await removeCartItem(itemId);
      dispatch(setCart(data.cart));
      return true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setUpdatingItemId(null));
    }
  };

  return {
    handleAddToCart,
    handleGetCart,
    handleUpdateQuantity,
    handleRemoveItem,
  };
}
