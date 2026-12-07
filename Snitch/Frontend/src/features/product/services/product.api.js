import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const productApi = axios.create({
  baseURL: `${BACKEND_URL}/api/products`,
  withCredentials: true,
});

export async function createProduct(formData) {
  const response = await productApi.post("/new", formData);
  return response;
}

export async function updateProductDetails(slug, formData) {
  const response = await productApi.patch(`/update/${slug}`, formData);
  return response;
}

export async function removeProduct(slug) {
  const response = await productApi.delete(`/remove/${slug}`);
  return response;
}

export async function getAllProducts() {
  const response = await productApi.get("/");
  return response;
}

export async function getSellerInventory() {
  const response = await productApi.get("/inventory");
  return response;
}

export async function getSellerProductDetails(slug) {
  const response = await productApi.get(`/inventory/${slug}`);
  return response;
}

export async function getProductDetails(slug) {
  const response = await productApi.get(`/${slug}`);
  return response;
}
