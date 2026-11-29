import { useDispatch, useSelector } from "react-redux";
import {
  setLoading,
  setError,
  updateCreatedProduct,
} from "../states/product.slice.js";
import {
  addProductVariants,
  updateProductVariant,
  removeProductVariant,
} from "../services/variant.product.api.js";

export function useProductVariant() {
  const dispatch = useDispatch();
  const selectedProduct = useSelector((state) => state.product.selectedProduct);
  const loading = useSelector((state) => state.product.loading);
  const error = useSelector((state) => state.product.error);

  const handleAddVariant = async (slug, formData) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await addProductVariants(slug, formData);
      dispatch(updateCreatedProduct(response.data.product));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };
  const handleUpdateVariant = async (slug, variantId, formData) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await updateProductVariant(slug, variantId, formData);
      dispatch(updateCreatedProduct(response.data.product));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };
  const handleRemoveVariant = async (slug, variantId) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await removeProductVariant(slug, variantId);
      dispatch(updateCreatedProduct(response.data.product));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    variants: selectedProduct?.variants || [],
    loading,
    error,
    handleAddVariant,
    handleUpdateVariant,
    handleRemoveVariant,
  };
}
