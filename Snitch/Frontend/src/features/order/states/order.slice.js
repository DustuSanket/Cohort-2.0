import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orders: [],
  sellerOrders: [],
  currentOrder: null,
  paymentSession: null, // returned by /checkout or /payments/retry/:orderId
  pagination: {
    page: 1,
    limit: 10,
    totalOrders: 0,
    totalPages: 1,
  },
  loading: false,
  checkoutLoading: false,
  verifyingPayment: false,
  error: null,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    setOrderLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCheckoutLoading: (state, action) => {
      state.checkoutLoading = action.payload;
    },
    setVerifyingPayment: (state, action) => {
      state.verifyingPayment = action.payload;
    },
    setOrderError: (state, action) => {
      state.error = action.payload;
    },
    setOrders: (state, action) => {
      state.orders = action.payload?.orders ?? [];
      if (action.payload?.pagination) {
        state.pagination = action.payload.pagination;
      }
      state.error = null;
    },
    setSellerOrders: (state, action) => {
      state.sellerOrders = action.payload ?? [];
      state.error = null;
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
      state.error = null;
    },
    setCheckoutSession: (state, action) => {
      const { order, payment } = action.payload || {};
      if (order) state.currentOrder = order;
      state.paymentSession = payment ?? null;
      state.error = null;
    },
    clearPaymentSession: (state) => {
      state.paymentSession = null;
    },
    updateOrderInList: (state, action) => {
      const updated = action.payload;
      if (!updated) return;

      if (state.currentOrder?._id === updated._id) {
        state.currentOrder = updated;
      }
      const idx = state.orders.findIndex((o) => o._id === updated._id);
      if (idx > -1) {
        state.orders[idx] = updated;
      }
    },
    clearOrders: () => initialState,
  },
});

export const {
  setOrderLoading,
  setCheckoutLoading,
  setVerifyingPayment,
  setOrderError,
  setOrders,
  setSellerOrders,
  setCurrentOrder,
  setCheckoutSession,
  clearPaymentSession,
  updateOrderInList,
  clearOrders,
} = orderSlice.actions;

export default orderSlice.reducer;
