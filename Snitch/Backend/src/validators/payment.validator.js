import { body, param } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

export const verifyRazorpayValidator = [
  body("razorpay_order_id")
    .trim()
    .notEmpty()
    .withMessage("razorpay_order_id is required")
    .isString(),

  body("razorpay_payment_id")
    .trim()
    .notEmpty()
    .withMessage("razorpay_payment_id is required")
    .isString(),

  body("razorpay_signature")
    .trim()
    .notEmpty()
    .withMessage("razorpay_signature is required")
    .isString(),

  validateResult,
];

export const verifyCashfreeValidator = [
  body("orderId")
    .trim()
    .notEmpty()
    .withMessage("Cashfree orderId is required")
    .isString(),

  validateResult,
];

export const retryPaymentValidator = [
  param("orderId")
    .trim()
    .notEmpty()
    .withMessage("Order ID or Order Number is required")
    .isString(),

  body("provider")
    .trim()
    .notEmpty()
    .withMessage("Payment provider is required")
    .isIn(["razorpay", "cashfree"])
    .withMessage("Provider must be either 'razorpay' or 'cashfree'"),

  validateResult,
];
export const orderIdParamValidator = [
  param("orderId")
    .trim()
    .notEmpty()
    .withMessage("Order ID is required")
    .isMongoId()
    .withMessage("Invalid order ID format"),

  validateResult,
];
