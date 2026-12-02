import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cartId: null,
  items: [],
  totalBasePrice: null,
  totalSavings: null,
  totalPrice: null,
  totalItems: null,
  currency: "INR",
  updatingItemId: null,
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setUpdatingItemId: (state, action) => {
      state.updatingItemId = action.payload;
    },
    setCart: (state, action) => {
      const cart = action.payload;
      if (!cart) {
        state.cartId = null;
        state.items = [];
        state.totalBasePrice = 0;
        state.totalSavings = 0;
        state.totalPrice = 0;
        state.totalItems = 0;
        state.error = null;
        return;
      }
      state.cartId = cart._id ?? state.cartId;
      state.items = Array.isArray(cart.items)
        ? cart.items.filter((i) => i && i._id && i.product)
        : [];
      state.totalBasePrice = cart.totalBasePrice ?? 0;
      state.totalSavings = cart.totalSavings ?? 0;
      state.totalPrice = cart.totalPrice ?? 0;
      state.totalItems = cart.totalItems ?? 0;
      state.currency = cart.currency ?? "INR";
      state.error = null;
    },
    clearCart: () => initialState,
  },
});

export const { setLoading, setError, setCart, setUpdatingItemId, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;
