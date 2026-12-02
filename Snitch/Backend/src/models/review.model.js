import mongoose from "mongoose";

const reviewImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    fileId: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "product",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "order",
      default: null,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    comment: {
      type: String,
      required: [true, "Review comment is required"],
      trim: true,
      minlength: [5, "Review must be at least 5 characters"],
      maxlength: [1500, "Review cannot exceed 1500 characters"],
    },
    images: {
      type: [reviewImageSchema],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "You can upload up to 5 review images",
      },
      default: [],
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    helpfulVotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    status: {
      type: String,
      enum: ["published", "hidden"],
      default: "published",
      index: true,
    },
  },
  { timestamps: true },
);

// One review per user per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Static helper to recalculate average rating & count on Product
reviewSchema.statics.recalculateProductRating = async function (productId) {
  const stats = await this.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        status: "published",
      },
    },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const Product = mongoose.model("product");
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      $set: {
        "ratings.average": Math.round(stats[0].avgRating * 10) / 10,
        "ratings.count": stats[0].totalReviews,
      },
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      $set: {
        "ratings.average": 0,
        "ratings.count": 0,
      },
    });
  }
};

reviewSchema.post("save", async function () {
  await this.constructor.recalculateProductRating(this.product);
});

reviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    await doc.constructor.recalculateProductRating(doc.product);
  }
});

const reviewModel = mongoose.model("review", reviewSchema);
export default reviewModel;
