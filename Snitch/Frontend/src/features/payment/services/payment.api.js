import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const paymentApi = axios.create({
  baseURL: `${BACKEND_URL}/api/payments`,
  withCredentials: true,
});

export async function verifyRazorpayPayment(payload) {
  const response = await paymentApi.post(`/verify/razorpay`, payload);
  return response.data;
}

export async function verifyCashfreePayment(cfOrderId) {
  const body =
    typeof cfOrderId === "string" ? { orderId: cfOrderId } : cfOrderId;
  const response = await paymentApi.post(`/verify/cashfree`, body);
  return response.data;
}

export async function retryOrderPayment(orderId, provider) {
  const body = typeof provider === "string" ? { provider } : provider;
  const response = await paymentApi.post(`/retry/${orderId}`, body);
  return response.data;
}

export async function getPaymentHistoryByOrder(orderId) {
  const response = await paymentApi.get(`/order/${orderId}`);
  return response.data;
}
