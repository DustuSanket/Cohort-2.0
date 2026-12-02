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

reviewRouter.get(
  "/product/:productId",
  productReviewsValidator,
  getProductReviews,
);

reviewRouter.post(
  "/product/:productId",
  identifyUser,
  upload.array("images", 5),
  createReviewValidator,
  createOrUpdateReview,
);

reviewRouter.patch(
  "/:reviewId/helpful",
  identifyUser,
  reviewIdValidator,
  toggleHelpfulVote,
);

reviewRouter.delete(
  "/:reviewId",
  identifyUser,
  reviewIdValidator,
  deleteReview,
);

export default reviewRouter;
