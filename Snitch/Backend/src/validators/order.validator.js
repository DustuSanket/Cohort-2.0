import { body, param } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

export const orderIdValidator = [
  param("orderId")
    .trim()
    .notEmpty()
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format"),

  validateResult,
];

export const checkoutValidator = [
  body("addressId")
    .trim()
    .notEmpty()
    .withMessage("Shipping address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),

  body("paymentMethod")
    .trim()
    .notEmpty()
    .withMessage("Payment method is required")
    .isIn(["razorpay", "cashfree", "cod"])
    .withMessage("Payment method must be 'razorpay', 'cashfree', or 'cod'"),

  body("notes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Order notes cannot exceed 500 characters"),

  validateResult,
];

export const cancelOrderValidator = [
  param("orderId")
    .trim()
    .notEmpty()
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format"),

  body("reason")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ min: 3, max: 300 })
    .withMessage("Cancellation reason must be between 3 and 300 characters"),

  validateResult,
];

export const updateOrderItemStatusValidator = [
  param("orderId")
    .trim()
    .notEmpty()
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format"),

  param("itemId")
    .trim()
    .notEmpty()
    .withMessage("Order item ID is required")
    .isMongoId()
    .withMessage("Invalid order item ID format"),

  body("status")
    .trim()
    .notEmpty()
    .withMessage("Item status is required")
    .isIn([
      "confirmed",
      "packed",
      "shipped",
      "delivered",
      "cancelled",
      "returned",
    ])
    .withMessage("Invalid item fulfillment status"),

  body("courier")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Courier name cannot exceed 100 characters"),

  body("trackingId")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Tracking ID cannot exceed 100 characters"),

  body("trackingUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL()
    .withMessage("Tracking URL must be a valid URL"),

  validateResult,
];
