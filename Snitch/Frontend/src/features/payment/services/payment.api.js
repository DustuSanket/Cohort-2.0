import axios from "axios";

const paymentApi = axios.create({
  baseURL: "/api/payments",
  withCredentials: true,
});

export async function verifyRazorpayPayment(payload) {
  const response = await paymentApi.post(`/verify/razorpay`, payload);
  return response.data;
}

export async function verifyCashfreePayment(payload) {
  const response = await paymentApi.post(`/verify/cashfree`, payload);
  return response.data;
}

export async function retryOrderPayment(orderId, payload) {
  const response = await paymentApi.post(`/retry/${orderId}`, payload);
  return response.data;
}

export async function getPaymentHistoryByOrder(orderId) {
  const response = await paymentApi.get(`/order/${orderId}`);
  return response.data;
}
