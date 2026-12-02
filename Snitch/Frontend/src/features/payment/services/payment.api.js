import axios from "axios";

const paymentApi = axios.create({
  baseURL: "/api/payments",
  withCredentials: true,
});

export async function verifyRazorpayPayment(payload) {
  const response = await paymentApi.post(`/verify/razorpay`, payload);
  return response.data;
}

export async function verifyCashfreePayment(cfOrderId) {
  const response = await paymentApi.post(`/verify/cashfree`, cfOrderId);
  return response.data;
}

export async function retryOrderPayment(orderId, provider) {
  const response = await paymentApi.post(`/retry/${orderId}`, provider);
  return response.data;
}

export async function getPaymentHistoryByOrder(orderId) {
  const response = await paymentApi.get(`/order/${orderId}`);
  return response.data;
}
