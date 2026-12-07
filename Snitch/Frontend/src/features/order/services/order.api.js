import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const orderApi = axios.create({
  baseURL: `${BACKEND_URL}/api/orders`,
  withCredentials: true,
});

export async function checkoutOrder(payload) {
  const response = await orderApi.post("/checkout", payload);
  return response.data;
}

export async function getUserOrders(params = {}) {
  const response = await orderApi.get("/", { params });
  return response.data;
}

export async function getOrderDetails(orderId) {
  const response = await orderApi.get(`/${orderId}`);
  return response.data;
}

export async function cancelOrder(orderId, reason) {
  const response = await orderApi.patch(`/${orderId}/cancel`, { reason });
  return response.data;
}

export async function getSellerOrders() {
  const response = await orderApi.get("/seller/list");
  return response.data;
}

export async function updateOrderItemStatus(orderId, itemId, payload) {
  const response = await orderApi.patch(
    `/seller/${orderId}/items/${itemId}/status`,
    payload,
  );
  return response.data;
}
