import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  productId: null,
  reviews: [],
  ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  pagination: {
    page: 1,
    limit: 10,
    totalReviews: 0,
    totalPages: 1,
  },
  loading: false,
  submitting: false,
  error: null,
};

const reviewSlice = createSlice({
  name: "review",
  initialState,
  reducers: {
    setReviewLoading: (state, action) => {
      state.loading = action.payload;
    },
    setReviewSubmitting: (state, action) => {
      state.submitting = action.payload;
    },
    setReviewError: (state, action) => {
      state.error = action.payload;
    },
    setProductReviews: (state, action) => {
      const { productId, reviews, ratingBreakdown, pagination } =
        action.payload || {};

      state.productId = productId ?? state.productId;
      state.reviews = Array.isArray(reviews)
        ? reviews.filter((r) => r && r._id)
        : [];
      if (ratingBreakdown) state.ratingBreakdown = ratingBreakdown;
      if (pagination) state.pagination = pagination;
      state.error = null;
    },
    updateReviewHelpful: (state, action) => {
      const { reviewId, userId, voted } = action.payload;
      const review = state.reviews.find((r) => r._id === reviewId);
      if (!review) return;

      const votes = review.helpfulVotes || [];
      if (voted) {
        if (!votes.includes(userId)) votes.push(userId);
      } else {
        review.helpfulVotes = votes.filter((id) => id !== userId);
      }
      review.helpfulCount = review.helpfulVotes.length;
    },
    removeReviewFromList: (state, action) => {
      const reviewId = action.payload;
      state.reviews = state.reviews.filter((r) => r._id !== reviewId);
      if (typeof state.pagination.total === "number") {
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      }
      if (typeof state.pagination.totalReviews === "number") {
        state.pagination.totalReviews = Math.max(
          0,
          state.pagination.totalReviews - 1,
        );
      }
    },
    clearReviews: () => initialState,
  },
});

export const {
  setReviewLoading,
  setReviewSubmitting,
  setReviewError,
  setProductReviews,
  updateReviewHelpful,
  removeReviewFromList,
  clearReviews,
} = reviewSlice.actions;

export default reviewSlice.reducer;
