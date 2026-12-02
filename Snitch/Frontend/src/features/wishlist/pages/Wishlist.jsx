import React from "react";
import { useWishlist } from "../hooks/useWishlist";
const Wishlist = () => {
  const { handleMoveToCart, handleGetWishlist, handleRemoveWishlistItem } =
    useWishlist();
  return <div>Wishlist</div>;
};

export default Wishlist;
