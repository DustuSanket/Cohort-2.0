import { body, param, query } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

export const productReviewsValidator = [
  param("productId")
    .trim()
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50")
    .toInt(),

  query("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating filter must be between 1 and 5")
    .toInt(),

  query("sort")
    .optional()
    .trim()
    .isIn(["newest", "oldest", "highest", "lowest", "helpful"])
    .withMessage("Invalid sort option"),

  validateResult,
];

export const createReviewValidator = [
  param("productId")
    .trim()
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format"),

  body("rating")
    .notEmpty()
    .withMessage("Rating is required")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5")
    .toInt(),

  body("title")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Review title cannot exceed 120 characters"),

  body("comment")
    .trim()
    .notEmpty()
    .withMessage("Review comment is required")
    .isLength({ min: 5, max: 1500 })
    .withMessage("Review comment must be between 5 and 1500 characters"),

  body("variantId")
    .optional({ values: "falsy" })
    .trim()
    .isMongoId()
    .withMessage("Invalid variant ID format"),

  validateResult,
];

export const reviewIdValidator = [
  param("reviewId")
    .trim()
    .notEmpty()
    .withMessage("Review ID is required")
    .isMongoId()
    .withMessage("Invalid review ID format"),

  validateResult,
];
