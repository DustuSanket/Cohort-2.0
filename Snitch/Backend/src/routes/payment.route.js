import { Router } from "express";
import { identifyUser } from "../middlewares/auth.middleware.js";
import {
  verifyRazorpayPayment,
  verifyCashfreePayment,
  retryOrderPayment,
  getPaymentHistoryByOrder,
  // handleRazorpayWebhook,
  // handleCashfreeWebhook,
} from "../controllers/payment.controller.js";
import {
  verifyRazorpayValidator,
  verifyCashfreeValidator,
  retryPaymentValidator,
  orderIdParamValidator,
} from "../validators/payment.validator.js";

const paymentRouter = Router();

// --- Authenticated Client Verification & Retry ---

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
paymentRouter.post(
  "/verify/razorpay",
  identifyUser,
  verifyRazorpayValidator,
  verifyRazorpayPayment,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
paymentRouter.post(
  "/verify/cashfree",
  identifyUser,
  verifyCashfreeValidator,
  verifyCashfreePayment,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
paymentRouter.post(
  "/retry/:orderId",
  identifyUser,
  retryPaymentValidator,
  retryOrderPayment,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
paymentRouter.get(
  "/order/:orderId",
  identifyUser,
  orderIdParamValidator,
  getPaymentHistoryByOrder,
);

// --- Public Gateway Webhooks (Verified via Gateway HMAC Signature, NOT JWT) ---

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
// paymentRouter.post("/webhook/razorpay", handleRazorpayWebhook);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
// paymentRouter.post("/webhook/cashfree", handleCashfreeWebhook);

export default paymentRouter;
