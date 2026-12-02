import axios from "axios";

const orderApi = axios.create({
  baseURL: "/api/orders",
  withCredentials: true,
});

export async function getUserOrders() {
  const response = orderApi.get("/");
  return response.data;
}

export async function getOrderDetails(orderId) {
  const response = orderApi.get(`/${orderId}`);
  return response.data;
}

export async function cancelOrder(orderId, payload) {
  const response = orderApi.patch(`/${orderId}/cancel`, payload);
  return response.data;
}

export async function getSellerOrders() {
  const response = orderApi.get(`/seller/list`);
  return response.data;
}

export async function updateOrderItemStatus(orderId, itemId, payload) {
  const response = orderApi.patch(
    `/seller/${orderId}/items/${itemId}/status`,
    payload,
  );
  return response.data;
}
