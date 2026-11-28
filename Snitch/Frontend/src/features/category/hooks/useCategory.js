import { useDispatch } from "react-redux";
import {
  createNewCategory,
  getAllCategories,
  getSellerCategories,
  transferCategoryProducts,
} from "../services/category.api.js";
import {
  setCategoryLoading,
  setCategoryError,
  setAllCategories,
  setSellerCategories,
  setSelectedCategory,
  addCategory,
} from "../states/category.slice.js";

export function useCategory() {
  const dispatch = useDispatch();

  const handleCreateNewCategory = async (formData) => {
    try {
      dispatch(setCategoryError(null));
      dispatch(setCategoryLoading(true));
      const response = await createNewCategory(formData);
      dispatch(addCategory(response.data?.category || response.data));
      return true;
    } catch (err) {
      dispatch(
        setCategoryError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setCategoryLoading(false));
    }
  };

  const handleGetAllCategories = async () => {
    try {
      dispatch(setCategoryError(null));
      dispatch(setCategoryLoading(true));
      const response = await getAllCategories();
      dispatch(setAllCategories(response.data));
      return response.data;
    } catch (err) {
      dispatch(
        setCategoryError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setCategoryLoading(false));
    }
  };

  const handleGetSellerCategories = async () => {
    try {
      dispatch(setCategoryError(null));
      dispatch(setCategoryLoading(true));
      const response = await getSellerCategories();
      dispatch(setSellerCategories(response.data));
      return response.data;
    } catch (err) {
      dispatch(
        setCategoryError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setCategoryLoading(false));
    }
  };

  const handleTransferCategoryProducts = async (formData) => {
    try {
      dispatch(setCategoryError(null));
      dispatch(setCategoryLoading(true));
      const response = await transferCategoryProducts(formData);
      return response.data;
    } catch (err) {
      dispatch(
        setCategoryError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setCategoryLoading(false));
    }
  };

  const selectCategory = (slug) => {
    dispatch(setSelectedCategory(slug));
  };

  return {
    handleCreateNewCategory,
    handleGetAllCategories,
    handleGetSellerCategories,
    handleTransferCategoryProducts,
    selectCategory,
  };
}
