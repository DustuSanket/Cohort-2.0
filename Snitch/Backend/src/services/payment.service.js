import crypto from "crypto";
import { Cashfree, CFEnvironment } from "cashfree-pg";
import Razorpay from "razorpay";
import { config } from "../config/config.js";

const isProd = config.NODE_ENV === "PRODUCTION";

const cashfree = new Cashfree(
  config.CASHFREE_ENV?.toUpperCase() === "PRODUCTION"
    ? CFEnvironment.PRODUCTION
    : CFEnvironment.SANDBOX,
  config.CASHFREE_APP_ID,
  config.CASHFREE_SECRET_KEY,
);

const razorpay = new Razorpay({
  key_id: config.RAZORPAY_KEY_ID,
  key_secret: config.RAZORPAY_SECRET,
});

const frontendUrl = isProd ? config.CLIENT_URL : "http://localhost:5173";

/**
 * Create a payment order with a supported gateway.
 * @param {{ order: object, user: object, provider: string }} input
 * @returns {Promise<object>} Gateway identifiers, persisted response data, and client payload.
 */
export const createOrder = async ({ order, user, provider }) => {
  const amount = order.pricing.payableAmount;
  const currency = order.pricing.currency || "INR";

  if (provider === "razorpay") {
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency,
      receipt: order.orderNumber,
      notes: {
        orderId: order._id.toString(),
        userId: user._id.toString(),
      },
    });

    return {
      provider: "razorpay",
      gatewayOrderId: rzpOrder.id,
      paymentSessionId: null,
      amount,
      currency: rzpOrder.currency,
      rawGatewayResponse: rzpOrder,
      clientPayload: {
        provider: "razorpay",
        keyId: config.RAZORPAY_KEY_ID,
        gatewayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
      },
    };
  }

  if (provider === "cashfree") {
    const cfOrderId = `${order.orderNumber}-${crypto.randomInt(100, 999)}`;

    const cfResponse = await cashfree.PGCreateOrder({
      order_id: cfOrderId,
      order_amount: amount,
      order_currency: currency,
      customer_details: {
        customer_id: user._id.toString(),
        customer_name: order.shippingAddress.fullName,
        customer_email: user.email || "customer@example.com",
        customer_phone: order.shippingAddress.phone,
      },
      order_meta: {
        return_url: `${frontendUrl}/checkout/verify?provider=cashfree&order_id=${cfOrderId}`,
      },
    });

    const cfData = cfResponse.data;

    return {
      provider: "cashfree",
      gatewayOrderId: cfData.order_id,
      paymentSessionId: cfData.payment_session_id,
      amount,
      currency,
      rawGatewayResponse: cfData,
      clientPayload: {
        provider: "cashfree",
        gatewayOrderId: cfData.order_id,
        paymentSessionId: cfData.payment_session_id,
        amount,
        currency,
      },
    };
  }

  throw new Error(`Unsupported payment provider: ${provider}`);
};

/**
 * Verify a client payment callback using Razorpay's signature or Cashfree's API.
 * @param {{ provider: string, payload: object }} input
 * @returns {Promise<object>} Verification result and gateway response details.
 */
export const verifyOrder = async ({ provider, payload }) => {
  if (provider === "razorpay") {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      payload;

    const expectedSignature = crypto
      .createHmac("sha256", config.RAZORPAY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isValid =
      expectedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(razorpay_signature),
      );

    return {
      verified: isValid,
      gatewayPaymentId: razorpay_payment_id,
      gatewaySignature: razorpay_signature,
      rawResponse: payload,
      failureReason: isValid
        ? null
        : {
            code: "SIGNATURE_MISMATCH",
            description: "Razorpay signature verification failed",
          },
    };
  }

  if (provider === "cashfree") {
    const { orderId } = payload;
    const cfPaymentsRes = await cashfree.PGOrderFetchPayments(orderId);
    const paymentsList = cfPaymentsRes.data || [];

    const successfulTx = paymentsList.find(
      (tx) => tx.payment_status === "SUCCESS",
    );

    if (!successfulTx) {
      const latestTx = paymentsList[0];
      return {
        verified: false,
        paymentStatus: latestTx?.payment_status || "PENDING",
        rawResponse: paymentsList,
        failureReason:
          latestTx?.payment_status === "FAILED"
            ? {
                code: latestTx.error_details?.error_code || "CF_FAILED",
                description:
                  latestTx.error_details?.error_description ||
                  "Cashfree payment failed",
              }
            : null,
      };
    }

    return {
      verified: true,
      gatewayPaymentId: String(successfulTx.cf_payment_id),
      rawResponse: successfulTx,
      methodDetails: {
        channel: successfulTx.payment_group?.toLowerCase() || "other",
      },
      failureReason: null,
    };
  }

  throw new Error(`Unsupported payment provider: ${provider}`);
};

/* ============================================================================
 * WEBHOOK SIGNATURE VERIFICATION (Commented out for localhost development)
 * Uncomment once deployed to a public HTTPS URL (e.g. Render) & webhook URLs
 * are registered in Razorpay / Cashfree dashboards.
 * ============================================================================
export const verifyWebhookSignature = ({ provider, rawBody, headers }) => {
  if (provider === "razorpay") {
    const signature = headers["x-razorpay-signature"];
    if (!signature || !config.RAZORPAY_WEBHOOK_SECRET) return false;

    const expected = crypto
      .createHmac("sha256", config.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    return (
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    );
  }

  if (provider === "cashfree") {
    const signature = headers["x-webhook-signature"];
    const timestamp = headers["x-webhook-timestamp"];
    if (!signature || !timestamp || !config.CASHFREE_SECRET_KEY) return false;

    const expected = crypto
      .createHmac("sha256", config.CASHFREE_SECRET_KEY)
      .update(`${timestamp}${rawBody}`)
      .digest("base64");

    return (
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    );
  }

  return false;
};
============================================================================ */
