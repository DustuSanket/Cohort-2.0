import axios from "axios";
const BACKEND_URL = import.meta.env.VITE_API_URL || "";
const reviewApi = axios.create({
  baseURL: `${BACKEND_URL}/api/reviews`,
  withCredentials: true,
});

export async function getProductReviews(productId, params = {}) {
  const response = await reviewApi.get(`/product/${productId}`, { params });
  return response.data;
}

export async function createOrUpdateReview(productId, formData) {
  const response = await reviewApi.post(`/product/${productId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function toggleHelpfulVote(reviewId) {
  const response = await reviewApi.patch(`/${reviewId}/helpful`);
  return response.data;
}

export async function deleteReview(reviewId) {
  const response = await reviewApi.delete(`/${reviewId}`);
  return response.data;
}
