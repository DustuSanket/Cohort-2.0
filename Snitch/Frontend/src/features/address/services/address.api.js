import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";

const addressApi = axios.create({
  baseURL: `${BACKEND_URL}/api/addresses`,
  withCredentials: true,
});

export async function getUserAddresses() {
  const response = await addressApi.get(`/`);
  return response.data;
}

export async function addAddress(formData) {
  const response = await addressApi.post(`/`, formData);
  return response.data;
}

export async function updateAddress(addressId, formData) {
  const response = await addressApi.patch(`/${addressId}`, formData);
  return response.data;
}

export async function setDefaultAddress(addressId) {
  const response = await addressApi.get(`/${addressId}/default`);
  return response.data;
}

export async function deleteAddress(addressId) {
  const response = await addressApi.delete(`/${addressId}`);
  return response.data;
}
