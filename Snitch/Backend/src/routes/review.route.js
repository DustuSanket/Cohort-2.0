import { Router } from "express";
import { identifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  createOrUpdateReview,
  getProductReviews,
  toggleHelpfulVote,
  deleteReview,
} from "../controllers/review.controller.js";
import {
  createReviewValidator,
  productReviewsValidator,
  reviewIdValidator,
} from "../validators/review.validator.js";

const reviewRouter = Router();

/**
 * @route   GET /api/reviews/product/:productId
 * @desc    Fetch published reviews and rating totals for a product.
 * @access  Public
 */
reviewRouter.get(
  "/product/:productId",
  productReviewsValidator,
  getProductReviews,
);

/**
 * @route   POST /api/reviews/product/:productId
 * @desc    Create or update the authenticated user's review for a product.
 * @access  Private
 */
reviewRouter.post(
  "/product/:productId",
  identifyUser,
  upload.array("images", 5),
  createReviewValidator,
  createOrUpdateReview,
);

/**
 * @route   PATCH /api/reviews/:reviewId/helpful
 * @desc    Toggle the authenticated user's helpful vote on a review.
 * @access  Private
 */
reviewRouter.patch(
  "/:reviewId/helpful",
  identifyUser,
  reviewIdValidator,
  toggleHelpfulVote,
);

/**
 * @route   DELETE /api/reviews/:reviewId
 * @desc    Delete a review owned by the authenticated user.
 * @access  Private
 */
reviewRouter.delete(
  "/:reviewId",
  identifyUser,
  reviewIdValidator,
  deleteReview,
);

export default reviewRouter;
