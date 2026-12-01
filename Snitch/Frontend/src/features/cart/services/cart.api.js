import axios from "axios";

const cartApi = axios.create({
  baseURL: "/api/cart",
  withCredentials: true,
});

export async function addToCart(slug, variantId, quantity = 1) {
  const response = await cartApi.post(`/add/${slug}/${variantId}`, {
    quantity,
  });
  return response.data;
}
