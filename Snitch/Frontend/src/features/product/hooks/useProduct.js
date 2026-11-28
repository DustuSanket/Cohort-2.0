import { useDispatch } from "react-redux";
import {
  createProduct,
  getAllProducts,
  getProductDetails,
  getSellerInventory,
  removeProduct,
  updateProductDetails,
  getSellerProductDetails,
} from "../services/product.api.js";
import {
  setLoading,
  setError,
  setProducts,
  setSellerInventory,
  setSelectedProduct,
  addCreatedProduct,
  removeCreatedProduct,
  updateCreatedProduct,
} from "../states/product.slice.js";

export function useProduct() {
  const dispatch = useDispatch();

  const handleCreateProduct = async (formData) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await createProduct(formData);
      const created = response.data?.product || response.data;
      dispatch(addCreatedProduct(created));
      return created || true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleRemoveProduct = async (slug) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await removeProduct(slug);
      dispatch(removeCreatedProduct(response.data?.deletedSlug || slug));
      return true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUpdateProductDetails = async (slug, formData) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await updateProductDetails(slug, formData);
      const updated = response.data?.product || response.data;
      dispatch(updateCreatedProduct(updated));
      return updated || true;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetAllProducts = async () => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await getAllProducts();
      dispatch(setProducts(response.data));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetSellerProductDetails = async (slug) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await getSellerProductDetails(slug);
      dispatch(setSelectedProduct(response.data));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetProductDetails = async (slug) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await getProductDetails(slug);
      dispatch(setSelectedProduct(response.data));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetSellerInventory = async () => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await getSellerInventory();
      dispatch(setSellerInventory(response.data));
      return response.data;
    } catch (err) {
      dispatch(setError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    handleCreateProduct,
    handleGetAllProducts,
    handleGetProductDetails,
    handleGetSellerInventory,
    handleRemoveProduct,
    handleUpdateProductDetails,
    handleGetSellerProductDetails,
  };
}
