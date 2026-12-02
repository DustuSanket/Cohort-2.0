import axios from "axios";

const wishlistApi = axios.create({
  baseURL: "/api/wishlist",
  withCredentials: true,
});

export async function getWishlist() {
  const response = await wishlistApi.get("/");
  return response.data;
}

export async function toggleWishlistItem(productId, variantId) {
  const response = await wishlistApi.post(`/api/wishlist/toggle/${productId}`, {
    variantId,
  });
  return response.data;
}

export async function removeWishlistItem(itemId) {
  const response = await wishlistApi.delete(`/api/wishlist/item/${itemId}`);
  return response.data;
}

export async function moveWishlistItemToCart(itemId) {
  const response = await wishlistApi.post(
    `/api/wishlist/item/${itemId}/move-to-cart`,
  );
  return response.data;
}
