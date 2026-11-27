import mongoose from "mongoose";
import slugify from "slugify";
import crypto from "crypto";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "categories",
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    price: {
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
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        fileId: {
          type: String,
          required: true,
        },
      },
    ],
    stock: {
      inStock: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
      reserved: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
    },
    status: {
      type: String,
      enum: ["unlisted", "listed"],
      default: "unlisted",
      index: true,
    },
  },
  { timestamps: true },
);

productSchema.pre("validate", function (next) {
  if (this.isModified("title") && !this.slug) {
    const baseSlug = slugify(this.title, { lower: true, strict: true });
    const randomSuffix = crypto.randomBytes(2).toString("hex");
    this.slug = `${baseSlug}-${randomSuffix}`;
  }

  if (!this.sku && this.title) {
    const titlePrefix = this.title
      .replace(/[^a-zA-Z0-9]/g, "")
      .substring(0, 3)
      .toUpperCase();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.sku = `PRD-${titlePrefix || "GEN"}-${randomNum}`;
  }

  next();
});
productSchema.index({ title: "text", description: "text" });

const productModel = new mongoose.model("product", productSchema);

export default productModel;
