import mongoose from "mongoose";

const refundSchema = new mongoose.Schema(
  {
    gatewayRefundId: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "processed", "failed"],
      default: "pending",
    },
    processedAt: Date,
  },
  { _id: true, timestamps: true },
);

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "order",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ["razorpay", "cashfree", "cod"],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    // Gateway order identifier:
    // - Razorpay: razorpay_order_id (e.g. "order_P9x...")
    // - Cashfree: order_id / cf_order_id
    // - COD: internal reference (e.g. "COD-ORD-...")
    gatewayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    // Cashfree-specific checkout token required by @cashfreepayments/cashfree-js
    paymentSessionId: {
      type: String,
      trim: true,
      default: null,
    },
    // Populated once payment completes or fails:
    // - Razorpay: razorpay_payment_id ("pay_...")
    // - Cashfree: cf_payment_id
    gatewayPaymentId: {
      type: String,
      sparse: true,
      index: true,
      trim: true,
    },
    // Razorpay HMAC signature or Cashfree webhook signature verification marker
    gatewaySignature: {
      type: String,
      trim: true,
      select: false,
    },
    // Normalized payment instrument details (UPI, Card,Debit Card, Credit Card, Netbanking, Wallet, COD)
    paymentMethodDetails: {
      channel: {
        type: String,
        enum: [
          "upi",
          "card",
          "debit_card",
          "credit_card",
          "netbanking",
          "wallet",
          "emi",
          "cod",
          "other",
        ],
        default: "other",
      },
      upiId: { type: String, trim: true },
      cardNetwork: { type: String, trim: true },
      cardLast4: { type: String, trim: true },
      bank: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: [
        "created",
        "authorized",
        "captured",
        "failed",
        "cancelled",
        "refunded",
        "partially_refunded",
      ],
      default: "created",
      index: true,
    },
    failureReason: {
      code: { type: String, trim: true },
      description: { type: String, trim: true },
    },
    verifiedVia: {
      type: String,
      enum: ["client_callback", "webhook", "server_poll", "cod_delivery", null],
      default: null,
    },
    webhookVerified: {
      type: Boolean,
      default: false,
    },

    rawGatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
      select: false,
    },
    refunds: {
      type: [refundSchema],
      default: [],
    },
    paidAt: Date,
  },
  { timestamps: true },
);

const paymentModel = mongoose.model("payment", paymentSchema);
export default paymentModel;
