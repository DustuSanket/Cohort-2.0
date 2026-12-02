import mongoose from "mongoose";
import crypto from "crypto";

const priceSnapshotSchema = new mongoose.Schema(
  {
    basePrice: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
  },
  { _id: false },
);

const shippingAddressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    alternatePhone: { type: String, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },
    landmark: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    district: { type: String, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, default: "India" },
    addressType: {
      type: String,
      enum: ["home", "work", "other"],
      default: "home",
    },
  },
  { _id: false },
);

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "product",
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    size: {
      label: { type: String, trim: true },
      inches: { type: Number, min: 0 },
    },
    color: {
      name: { type: String, trim: true },
      hex: { type: String, trim: true },
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: priceSnapshotSchema,
      required: true,
    },
    itemSubtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    itemStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "packed",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "pending",
    },
    isDirectBuy: { type: Boolean, default: false },
    tracking: {
      courier: { type: String, trim: true },
      trackingId: { type: String, trim: true },
      trackingUrl: { type: String, trim: true },
      shippedAt: Date,
      deliveredAt: Date,
    },
  },
  { _id: true },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    shippingAddress: {
      type: shippingAddressSnapshotSchema,
      required: true,
    },
    pricing: {
      totalBasePrice: { type: Number, required: true, min: 0 },
      totalDiscount: { type: Number, required: true, min: 0, default: 0 },
      shippingFee: { type: Number, required: true, min: 0, default: 0 },
      taxAmount: { type: Number, required: true, min: 0, default: 0 },
      payableAmount: { type: Number, required: true, min: 0 },
      currency: { type: String, default: "INR" },
    },
    paymentInfo: {
      method: {
        type: String,
        enum: ["razorpay", "cashfree", "cod"],
        required: true,
      },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded", "partially_refunded"],
        default: "pending",
        index: true,
      },
      latestPayment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "payment",
        default: null,
      },
      paidAt: Date,
    },
    orderStatus: {
      type: String,
      enum: [
        "awaiting_payment",
        "placed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "awaiting_payment",
      index: true,
    },
    stockReserved: {
      type: Boolean,
      default: false,
    },
    stockReservationExpiresAt: {
      type: Date,
      default: null,
    },
    cancellation: {
      reason: { type: String, trim: true },
      cancelledBy: {
        type: String,
        enum: ["user", "seller", "admin", "system"],
      },
      cancelledAt: Date,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true },
);

orderSchema.pre("validate", function () {
  if (!this.orderNumber) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomPart = crypto.randomInt(100000, 999999);
    this.orderNumber = `ORD-${datePart}-${randomPart}`;
  }
});

const orderModel = mongoose.model("order", orderSchema);
export default orderModel;
