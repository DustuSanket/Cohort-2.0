import { createSlice } from "@reduxjs/toolkit";

function normalizeProductList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.inventory)) return payload.inventory;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

const productSlice = createSlice({
  name: "product",
  initialState: {
    products: [],
    sellerInventory: [],
    selectedProduct: null,
    loading: false,
    error: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setProducts(state, action) {
      state.products = normalizeProductList(action.payload);
    },
    setSellerInventory(state, action) {
      state.sellerInventory = normalizeProductList(action.payload);
    },
    setSelectedProduct(state, action) {
      state.selectedProduct = action.payload;
    },
    addCreatedProduct(state, action) {
      const product = action.payload?.product || action.payload;
      if (!product || !product._id) return;
      if (!Array.isArray(state.sellerInventory)) state.sellerInventory = [];
      if (!Array.isArray(state.products)) state.products = [];

      state.sellerInventory.unshift(product);
      if (product.status === "listed") {
        state.products.unshift(product);
      }
    },
    removeCreatedProduct: (state, action) => {
      const deletedSlug = action.payload;
      if (Array.isArray(state.sellerInventory)) {
        state.sellerInventory = state.sellerInventory.filter(
          (item) => item.slug !== deletedSlug,
        );
      }
      if (Array.isArray(state.products)) {
        state.products = state.products.filter(
          (item) => item.slug !== deletedSlug,
        );
      }
      if (state.selectedProduct?.slug === deletedSlug) {
        state.selectedProduct = null;
      }
    },
    updateCreatedProduct: (state, action) => {
      const updated = action.payload?.product || action.payload;
      if (!updated || !updated._id) return;

      if (Array.isArray(state.sellerInventory)) {
        const invIndex = state.sellerInventory.findIndex(
          (item) => item._id === updated._id,
        );
        if (invIndex !== -1) {
          state.sellerInventory[invIndex] = updated;
        }
      }

      if (Array.isArray(state.products)) {
        const prodIndex = state.products.findIndex(
          (item) => item._id === updated._id,
        );
        if (updated.status === "listed") {
          if (prodIndex !== -1) {
            state.products[prodIndex] = updated;
          } else {
            state.products.unshift(updated);
          }
        } else if (prodIndex !== -1) {
          state.products.splice(prodIndex, 1);
        }
      }

      if (state.selectedProduct?._id === updated._id) {
        state.selectedProduct = updated;
      }
    },
  },
});

export const {
  setLoading,
  setError,
  setProducts,
  setSellerInventory,
  setSelectedProduct,
  addCreatedProduct,
  removeCreatedProduct,
  updateCreatedProduct,
} = productSlice.actions;

export default productSlice.reducer;
