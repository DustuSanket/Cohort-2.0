import { body, param } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

export const toggleWishlistValidator = [
  param("productId")
    .trim()
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid product ID format"),

  body("variantId")
    .optional({ values: "falsy" })
    .trim()
    .isMongoId()
    .withMessage("Invalid variant ID format"),

  validateResult,
];

export const wishlistItemIdValidator = [
  param("itemId")
    .trim()
    .notEmpty()
    .withMessage("Wishlist item ID is required")
    .isMongoId()
    .withMessage("Invalid wishlist item ID format"),

  validateResult,
];
