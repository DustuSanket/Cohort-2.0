import { useDispatch, useSelector } from "react-redux";
import {
  setReviewLoading,
  setReviewSubmitting,
  setReviewError,
  setProductReviews,
  updateReviewHelpful,
  removeReviewFromList,
} from "../states/review.slice.js";
import {
  getProductReviews,
  createOrUpdateReview,
  toggleHelpfulVote,
  deleteReview,
} from "../services/review.api.js";

export function useReview() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const handleGetProductReviews = async (productId, params = {}) => {
    try {
      dispatch(setReviewLoading(true));
      dispatch(setReviewError(null));

      const data = await getProductReviews(productId, params);

      dispatch(
        setProductReviews({
          productId,
          reviews: data.reviews,
          ratingBreakdown: data.ratingBreakdown,
          pagination: data.pagination,
        }),
      );
      return true;
    } catch (err) {
      dispatch(setReviewError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setReviewLoading(false));
    }
  };

  const handleSubmitReview = async (
    productId,
    { rating, comment, title, variantId, images = [] },
  ) => {
    try {
      dispatch(setReviewSubmitting(true));
      dispatch(setReviewError(null));

      const formData = new FormData();
      formData.append("rating", String(rating));
      formData.append("comment", comment);
      if (title?.trim()) formData.append("title", title.trim());
      if (variantId) formData.append("variantId", variantId);

      if (Array.isArray(images) && images.length > 0) {
        images.slice(0, 5).forEach((file) => {
          formData.append("images", file);
        });
      }

      const data = await createOrUpdateReview(productId, formData);

      await handleGetProductReviews(productId);
      return data.review;
    } catch (err) {
      dispatch(setReviewError(err?.response?.data || { message: err.message }));
      return null;
    } finally {
      dispatch(setReviewSubmitting(false));
    }
  };

  const handleToggleHelpful = async (reviewId) => {
    try {
      dispatch(setReviewError(null));
      const data = await toggleHelpfulVote(reviewId);

      const currentUser = user?.user || user;
      const userId = currentUser?._id || currentUser?.id;

      if (userId) {
        dispatch(
          updateReviewHelpful({
            reviewId,
            userId,
            voted: data.voted,
          }),
        );
      }
      return data;
    } catch (err) {
      dispatch(setReviewError(err?.response?.data || { message: err.message }));
      return null;
    }
  };

  const handleDeleteReview = async (reviewId, productId) => {
    try {
      dispatch(setReviewSubmitting(true));
      dispatch(setReviewError(null));
      await deleteReview(reviewId);
      dispatch(removeReviewFromList(reviewId));

      if (productId) {
        await handleGetProductReviews(productId);
      }
      return true;
    } catch (err) {
      dispatch(setReviewError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setReviewSubmitting(false));
    }
  };

  return {
    handleGetProductReviews,
    handleSubmitReview,
    handleToggleHelpful,
    handleDeleteReview,
  };
}
