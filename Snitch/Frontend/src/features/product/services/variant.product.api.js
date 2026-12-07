import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const variantApi = axios.create({
  baseURL: `${BACKEND_URL}/api/products/variants`,
  withCredentials: true,
});

export async function addProductVariants(slug, formData) {
  const response = await variantApi.post(`/${slug}`, formData);
  return response;
}

export async function removeProductVariant(slug, variantId) {
  const response = await variantApi.delete(`/${slug}/${variantId}`);
  return response;
}

export async function updateProductVariant(slug, variantId, formData) {
  const response = await variantApi.patch(`/${slug}/${variantId}`, formData);
  return response;
}
