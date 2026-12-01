import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setItems: (state, action) => {
      state.items = action.payload;
      console.log(state.items);
    },
    addToCartItems: (state, action) => {
      state.items.push(action.payload);
    },
  },
});

export const { setItems, setLoading, setError, addToCartItems } =
  cartSlice.actions;

export default cartSlice.reducer;
