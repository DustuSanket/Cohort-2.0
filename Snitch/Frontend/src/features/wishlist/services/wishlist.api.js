import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const wishlistApi = axios.create({
  baseURL: `${BACKEND_URL}/api/wishlist`,
  withCredentials: true,
});

export async function getWishlist() {
  const response = await wishlistApi.get("/");
  return response.data;
}

export async function toggleWishlistItem(productId, variantId) {
  const response = await wishlistApi.post(`/toggle/${productId}`, {
    variantId,
  });
  return response.data;
}

export async function removeWishlistItem(itemId) {
  const response = await wishlistApi.delete(`/item/${itemId}`);
  return response.data;
}

export async function moveWishlistItemToCart(itemId) {
  const response = await wishlistApi.post(`/item/${itemId}/move-to-cart`);
  return response.data;
}
