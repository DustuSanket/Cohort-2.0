import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/states/auth.slice.js";
import productReducer from "../features/product/states/product.slice.js";
import categoryReducer from "../features/category/states/category.slice.js";
import cartReducer from "../features/cart/states/cart.slice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    product: productReducer,
    category: categoryReducer,
    cart: cartReducer,
  },
});
