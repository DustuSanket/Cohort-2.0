import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const cartApi = axios.create({
  baseURL: `${BACKEND_URL}/api/cart`,
  withCredentials: true,
});

export async function addToCart(slug, variantId, quantity = 1) {
  const response = await cartApi.post(`/add/${slug}/${variantId}`, {
    quantity,
  });
  return response.data;
}

export async function getCart() {
  const response = await cartApi.get("/");
  return response.data;
}

export async function updateQuantity(itemId, payload) {
  const response = await cartApi.patch(`/update/${itemId}`, payload);
  return response.data;
}

export async function removeCartItem(itemId) {
  const response = await cartApi.delete(`/remove/${itemId}`);
  return response.data;
}
