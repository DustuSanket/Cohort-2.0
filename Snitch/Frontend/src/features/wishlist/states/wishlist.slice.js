import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  _id: null,
  items: [],
  totalItems: 0,
  loading: false,
  togglingId: null,
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    setWishlistLoading: (state, action) => {
      state.loading = action.payload;
    },
    setWishlistTogglingId: (state, action) => {
      state.togglingId = action.payload;
    },
    setWishlistError: (state, action) => {
      state.error = action.payload;
    },
    setWishlist: (state, action) => {
      const wishlist = action.payload;
      if (!wishlist) {
        state._id = null;
        state.items = [];
        state.totalItems = 0;
        state.error = null;
        return;
      }

      state._id = wishlist._id ?? state._id;
      state.items = Array.isArray(wishlist.items)
        ? wishlist.items.filter((i) => i && i._id && i.product)
        : [];
      state.totalItems = state.items.length;
      state.error = null;
    },
    clearWishlist: () => initialState,
  },
});

export const {
  setWishlistLoading,
  setWishlistTogglingId,
  setWishlistError,
  setWishlist,
  clearWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
