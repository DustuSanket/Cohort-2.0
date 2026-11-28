import { createSlice } from "@reduxjs/toolkit";

function normalizeCategoryArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.categories)) return payload.categories;
  if (Array.isArray(payload?.sellerCategories)) return payload.sellerCategories;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

const categorySlice = createSlice({
  name: "category",
  initialState: {
    categories: [],
    sellerCategories: [],
    selectedCategory: "all",
    loading: false,
    error: null,
  },
  reducers: {
    setCategoryLoading(state, action) {
      state.loading = action.payload;
    },
    setCategoryError(state, action) {
      state.error = action.payload;
    },
    setAllCategories(state, action) {
      state.categories = normalizeCategoryArray(action.payload);
    },
    setSellerCategories(state, action) {
      state.sellerCategories = normalizeCategoryArray(action.payload);
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload;
    },
    addCategory(state, action) {
      const newCategory = action.payload?.category || action.payload;
      if (!newCategory || !newCategory._id) return;

      if (!Array.isArray(state.categories)) {
        state.categories = [];
      }
      if (!Array.isArray(state.sellerCategories)) {
        state.sellerCategories = [];
      }

      const existsInAll = state.categories.some(
        (c) => c._id === newCategory._id,
      );
      if (!existsInAll) {
        state.categories.push(newCategory);
        state.categories.sort((a, b) =>
          (a.title || "").localeCompare(b.title || ""),
        );
      }

      const existsInSeller = state.sellerCategories.some(
        (c) => c._id === newCategory._id,
      );
      if (!existsInSeller) {
        state.sellerCategories.push(newCategory);
        state.sellerCategories.sort((a, b) =>
          (a.title || "").localeCompare(b.title || ""),
        );
      }
    },
  },
});

export const {
  setCategoryLoading,
  setCategoryError,
  setAllCategories,
  setSellerCategories,
  setSelectedCategory,
  addCategory,
} = categorySlice.actions;

export default categorySlice.reducer;
