import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/states/auth.slice.js";
import productReducer from "../features/product/states/product.slice.js";
import categoryReducer from "../features/category/states/category.slice.js";
import cartReducer from "../features/cart/states/cart.slice.js";
import addressReducer from "../features/address/states/address.slice.js";
import reviewReducer from "../features/review/states/review.slice.js";
import orderReducer from "../features/order/states/order.slice.js";
import wishlistReducer from "../features/wishlist/states/wishlist.slice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    product: productReducer,
    category: categoryReducer,
    cart: cartReducer,
    address: addressReducer,
    review: reviewReducer,
    order: orderReducer,
    wishlist: wishlistReducer,
  },
});
