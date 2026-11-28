import axios from "axios";

const categoryApi = axios.create({
  baseURL: "/api/category",
  withCredentials: true,
});

export async function getAllCategories() {
  const response = await categoryApi.get("/");
  return response;
}

export async function getSellerCategories() {
  const response = await categoryApi.get("/my-categories");
  return response;
}

export async function createNewCategory(formData) {
  const response = await categoryApi.post("/new", formData);
  return response;
}

export async function transferCategoryProducts(formData) {
  const response = await categoryApi.patch("/transfer-products", formData);
  return response;
}
