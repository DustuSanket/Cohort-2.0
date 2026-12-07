import mongoose from "mongoose";
import paymentModel from "../models/payment.model.js";
import orderModel from "../models/order.model.js";
import productModel from "../models/product.model.js";
import cartModel from "../models/cart.model.js";
import {
  createOrder as createGatewayOrder,
  verifyOrder as verifyGatewayOrder,
  // verifyWebhookSignature,
} from "../services/payment.service.js";

const ALLOWED_CHANNELS = [
  "upi",
  "card",
  "debit_card",
  "credit_card",
  "netbanking",
  "wallet",
  "emi",
  "paylater",
  "cod",
  "other",
];

function sanitizeMethodDetails(details = {}) {
  const cleaned = { ...details };
  if (cleaned.channel) {
    const normalized = String(cleaned.channel).toLowerCase();
    cleaned.channel = ALLOWED_CHANNELS.includes(normalized)
      ? normalized
      : "other";
  }
  return cleaned;
}

/**
 * Persist a successful payment once, confirm the order, convert reserved stock,
 * and clear the cart for a cart-based checkout.
 */
async function finalizeSuccessfulPayment({
  paymentDoc,
  gatewayPaymentId,
  gatewaySignature = null,
  verifiedVia,
  rawPayload,
  methodDetails = {},
}) {
  if (paymentDoc.status === "captured") {
    return await orderModel.findById(paymentDoc.order);
  }

  paymentDoc.status = "captured";
  paymentDoc.gatewayPaymentId = gatewayPaymentId;
  if (gatewaySignature) paymentDoc.gatewaySignature = gatewaySignature;
  paymentDoc.verifiedVia = verifiedVia;
  paymentDoc.paidAt = new Date();
  paymentDoc.rawGatewayResponse = rawPayload;

  const safeMethodDetails = sanitizeMethodDetails(methodDetails);
  if (Object.keys(safeMethodDetails).length > 0) {
    paymentDoc.paymentMethodDetails = {
      ...paymentDoc.paymentMethodDetails,
      ...safeMethodDetails,
    };
  }
  await paymentDoc.save();

  const order = await orderModel.findById(paymentDoc.order);
  if (!order) return null;

  if (order.paymentInfo.status !== "paid") {
    for (const item of order.items) {
      const incUpdate = order.stockReserved
        ? {
            "variants.$.stock.inStock": -item.quantity,
            "variants.$.stock.reserved": -item.quantity,
          }
        : {
            "variants.$.stock.inStock": -item.quantity,
          };

      await productModel.updateOne(
        {
          _id: new mongoose.Types.ObjectId(item.product),
          "variants._id": new mongoose.Types.ObjectId(item.variant),
        },
        { $inc: incUpdate },
      );

      if (item.itemStatus === "pending") {
        item.itemStatus = "confirmed";
      }
    }

    order.stockReserved = false;
    order.stockReservationExpiresAt = null;
    order.orderStatus = "placed";
    order.paymentInfo.method = paymentDoc.provider;
    order.paymentInfo.status = "paid";
    order.paymentInfo.latestPayment = paymentDoc._id;
    order.paymentInfo.paidAt = new Date();
    await order.save();

    if (!order.isDirectBuy) {
      await cartModel.findOneAndUpdate(
        { user: order.user },
        { $set: { items: [] } },
      );
    }
  }

  return order;
}

/**
 * @desc Verify a Razorpay payment callback and confirm the associated order.
 * @route   POST /api/payments/verify/razorpay
 * @access  Private
 */
export async function verifyRazorpayPayment(req, res) {
  const { razorpay_order_id } = req.body;

  try {
    const paymentDoc = await paymentModel.findOne({
      gatewayOrderId: razorpay_order_id,
      user: req.user._id,
      provider: "razorpay",
    });

    if (!paymentDoc) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    const result = await verifyGatewayOrder({
      provider: "razorpay",
      payload: req.body,
    });

    if (!result.verified) {
      paymentDoc.status = "failed";
      paymentDoc.failureReason = result.failureReason;
      paymentDoc.rawGatewayResponse = result.rawResponse;
      await paymentDoc.save();

      return res.status(400).json({
        success: false,
        message:
          result.failureReason?.description || "Payment verification failed",
      });
    }

    const order = await finalizeSuccessfulPayment({
      paymentDoc,
      gatewayPaymentId: result.gatewayPaymentId,
      gatewaySignature: result.gatewaySignature,
      verifiedVia: "client_callback",
      rawPayload: result.rawResponse,
    });

    return res.status(200).json({
      success: true,
      message: "Razorpay payment verified and order confirmed",
      order,
    });
  } catch (err) {
    console.error("Verify Razorpay Payment Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to verify Razorpay payment",
    });
  }
}

/**
 * @desc Verify a Cashfree payment and confirm the associated order when successful.
 * @route   POST /api/payments/verify/cashfree
 * @access  Private
 */
export async function verifyCashfreePayment(req, res) {
  const { orderId } = req.body;

  try {
    const paymentDoc = await paymentModel.findOne({
      gatewayOrderId: orderId,
      user: req.user._id,
      provider: "cashfree",
    });

    if (!paymentDoc) {
      return res.status(404).json({
        success: false,
        message: "Cashfree payment record not found",
      });
    }

    const result = await verifyGatewayOrder({
      provider: "cashfree",
      payload: req.body,
    });

    if (!result.verified) {
      if (result.failureReason) {
        paymentDoc.status = "failed";
        paymentDoc.failureReason = result.failureReason;
        paymentDoc.rawGatewayResponse = result.rawResponse;
        await paymentDoc.save();
      }

      return res.status(400).json({
        success: false,
        message:
          result.failureReason?.description ||
          "Payment has not succeeded on Cashfree yet",
        paymentStatus: result.paymentStatus || "PENDING",
      });
    }

    const order = await finalizeSuccessfulPayment({
      paymentDoc,
      gatewayPaymentId: result.gatewayPaymentId,
      verifiedVia: "client_callback",
      rawPayload: result.rawResponse,
      methodDetails: result.methodDetails || {},
    });

    return res.status(200).json({
      success: true,
      message: "Cashfree payment verified and order confirmed",
      order,
    });
  } catch (err) {
    console.error("Verify Cashfree Payment Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to verify Cashfree payment",
    });
  }
}

/**
 * @desc Create a payment session to retry an unpaid order or switch gateways.
 * @route   POST /api/payments/retry/:orderId
 * @access  Private
 */
export async function retryOrderPayment(req, res) {
  const { orderId } = req.params;
  const { provider } = req.body;

  try {
    const query = mongoose.Types.ObjectId.isValid(orderId)
      ? { _id: orderId, user: req.user._id }
      : { orderNumber: orderId, user: req.user._id };

    const order = await orderModel.findOne(query);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.paymentInfo.status === "paid") {
      return res.status(400).json({
        success: false,
        message: "This order is already paid",
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot retry payment for a cancelled order",
      });
    }

    const gatewaySession = await createGatewayOrder({
      order,
      user: req.user,
      provider,
    });

    const paymentDoc = await paymentModel.create({
      order: order._id,
      user: req.user._id,
      provider: gatewaySession.provider,
      amount: gatewaySession.amount,
      currency: gatewaySession.currency,
      gatewayOrderId: gatewaySession.gatewayOrderId,
      paymentSessionId: gatewaySession.paymentSessionId,
      status: "created",
      rawGatewayResponse: gatewaySession.rawGatewayResponse,
    });

    order.paymentInfo.method = provider;
    order.paymentInfo.latestPayment = paymentDoc._id;
    await order.save();

    return res.status(200).json({
      success: true,
      message: `New ${provider} payment session created`,
      order,
      payment: gatewaySession.clientPayload,
    });
  } catch (err) {
    console.error("Retry Order Payment Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create retry payment session",
    });
  }
}

/**
 * @desc Fetch payment attempts for an order owned by the authenticated user.
 * @route   GET /api/payments/order/:orderId
 * @access  Private
 */
export async function getPaymentHistoryByOrder(req, res) {
  const { orderId } = req.params;

  try {
    const payments = await paymentModel
      .find({ order: orderId, user: req.user._id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Payment history fetched",
      payments,
    });
  } catch (err) {
    console.error("Get Payment History Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment history",
    });
  }
}

/* ============================================================================
 * WEBHOOK CONTROLLERS (Commented out for localhost development)
 * ============================================================================
export async function handleRazorpayWebhook(req, res) {
  try {
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : JSON.stringify(req.body);

    const isValid = verifyWebhookSignature({
      provider: "razorpay",
      rawBody,
      headers: req.headers,
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    const event = JSON.parse(rawBody);
    const paymentEntity = event.payload?.payment?.entity;

    if (event.event === "payment.captured" && paymentEntity) {
      const paymentDoc = await paymentModel.findOne({
        gatewayOrderId: paymentEntity.order_id,
        provider: "razorpay",
      });

      if (paymentDoc) {
        paymentDoc.webhookVerified = true;
        await finalizeSuccessfulPayment({
          paymentDoc,
          gatewayPaymentId: paymentEntity.id,
          verifiedVia: "webhook",
          rawPayload: event,
          methodDetails: {
            channel: paymentEntity.method || "other",
            upiId: paymentEntity.vpa || undefined,
            cardLast4: paymentEntity.card?.last4 || undefined,
            bank: paymentEntity.bank || undefined,
          },
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Razorpay Webhook Error:", err);
    return res.status(500).json({ success: false });
  }
}

export async function handleCashfreeWebhook(req, res) {
  try {
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : JSON.stringify(req.body);

    const isValid = verifyWebhookSignature({
      provider: "cashfree",
      rawBody,
      headers: req.headers,
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    const event = JSON.parse(rawBody);
    const cfOrderId = event.data?.order?.order_id;
    const cfPayment = event.data?.payment;

    if (event.type === "PAYMENT_SUCCESS_WEBHOOK" && cfOrderId && cfPayment) {
      const paymentDoc = await paymentModel.findOne({
        gatewayOrderId: cfOrderId,
        provider: "cashfree",
      });

      if (paymentDoc) {
        paymentDoc.webhookVerified = true;
        await finalizeSuccessfulPayment({
          paymentDoc,
          gatewayPaymentId: String(cfPayment.cf_payment_id),
          verifiedVia: "webhook",
          rawPayload: event,
          methodDetails: {
            channel: cfPayment.payment_group?.toLowerCase() || "other",
          },
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Cashfree Webhook Error:", err);
    return res.status(500).json({ success: false });
  }
}
============================================================================ */
