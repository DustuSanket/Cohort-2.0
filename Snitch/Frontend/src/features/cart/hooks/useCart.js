import { useDispatch } from "react-redux";
import {
  setItems,
  setLoading,
  setError,
  addToCartItems,
} from "../states/cart.slice.js";
import { addToCart } from "../services/cart.api.js";

export function useCart() {
  const dispatch = useDispatch();

  const handleAddToCart = async (slug, variantId, quantity = 1) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await addToCart(slug, variantId, quantity);
      dispatch(setItems(data.cart.items));
    } catch (error) {}
  };

  return {
    handleAddToCart,
  };
}
