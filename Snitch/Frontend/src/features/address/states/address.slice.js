import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  addresses: [],
  selectedAddressId: null,
  loading: false,
  submitting: false,
  error: null,
};

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {
    setAddressLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAddressSubmitting: (state, action) => {
      state.submitting = action.payload;
    },
    setAddressError: (state, action) => {
      state.error = action.payload;
    },
    setAddresses: (state, action) => {
      state.addresses = Array.isArray(action.payload)
        ? action.payload.filter((a) => a && a._id)
        : [];
      state.error = null;

      if (!state.selectedAddressId && state.addresses.length > 0) {
        const defaultAddr =
          state.addresses.find((a) => a.isDefault) || state.addresses[0];
        state.selectedAddressId = defaultAddr._id;
      }
    },
    setSelectedAddressId: (state, action) => {
      state.selectedAddressId = action.payload;
    },
    upsertAddressInList: (state, action) => {
      const saved = action.payload;
      if (!saved) return;

      if (saved.isDefault) {
        state.addresses.forEach((addr) => {
          addr.isDefault = false;
        });
        state.selectedAddressId = saved._id;
      }

      const idx = state.addresses.findIndex((a) => a._id === saved._id);
      if (idx > -1) {
        state.addresses[idx] = saved;
      } else {
        state.addresses.unshift(saved);
      }

      if (!state.selectedAddressId) {
        state.selectedAddressId = saved._id;
      }
      state.error = null;
    },
    removeAddressFromList: (state, action) => {
      const deletedId = action.payload;
      state.addresses = state.addresses.filter((a) => a._id !== deletedId);

      if (state.selectedAddressId === deletedId) {
        const next =
          state.addresses.find((a) => a.isDefault) || state.addresses[0];
        state.selectedAddressId = next ? next._id : null;
      }
      state.error = null;
    },
    clearAddresses: () => initialState,
  },
});

export const {
  setAddressLoading,
  setAddressSubmitting,
  setAddressError,
  setAddresses,
  setSelectedAddressId,
  upsertAddressInList,
  removeAddressFromList,
  clearAddresses,
} = addressSlice.actions;

export default addressSlice.reducer;
