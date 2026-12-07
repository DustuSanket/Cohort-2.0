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
 * @route   POST /api/payments/verify/razorpay
 * @desc    Verify a Razorpay payment callback for the authenticated user.
 * @access  Private
 */
paymentRouter.post(
  "/verify/razorpay",
  identifyUser,
  verifyRazorpayValidator,
  verifyRazorpayPayment,
);

/**
 * @route   POST /api/payments/verify/cashfree
 * @desc    Verify a Cashfree payment for the authenticated user.
 * @access  Private
 */
paymentRouter.post(
  "/verify/cashfree",
  identifyUser,
  verifyCashfreeValidator,
  verifyCashfreePayment,
);

/**
 * @route   POST /api/payments/retry/:orderId
 * @desc    Create a payment session to retry payment for an unpaid order.
 * @access  Private
 */
paymentRouter.post(
  "/retry/:orderId",
  identifyUser,
  retryPaymentValidator,
  retryOrderPayment,
);

/**
 * @route   GET /api/payments/order/:orderId
 * @desc    Fetch payment attempts for an order owned by the authenticated user.
 * @access  Private
 */
paymentRouter.get(
  "/order/:orderId",
  identifyUser,
  orderIdParamValidator,
  getPaymentHistoryByOrder,
);

// Webhook handlers are currently disabled during local development.
// paymentRouter.post("/webhook/razorpay", handleRazorpayWebhook);

// paymentRouter.post("/webhook/cashfree", handleCashfreeWebhook);

export default paymentRouter;
