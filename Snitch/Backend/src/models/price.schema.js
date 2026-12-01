import mongoose from "mongoose";

const priceSchema = new mongoose.Schema(
  {
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discountedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ["USD", "INR", "EUR", "JPY", "GBP"],
      default: "INR",
    },
  },
  {
    _id: false,
  },
);

export default priceSchema;
