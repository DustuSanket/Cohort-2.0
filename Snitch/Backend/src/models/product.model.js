import mongoose from "mongoose";
import slugify from "slugify";
import crypto from "crypto";

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  size: {
    label: {
      type: String,
      uppercase: true,
      trim: true,
      default: "FREE",
    },
    inches: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  color: {
    name: {
      type: String,
      trim: true,
      default: "Standard",
    },
    hex: {
      type: String,
      trim: true,
      default: "#000000",
    },
  },
  customAttributes: {
    type: Map,
    of: String,
    default: {},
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
});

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
    variants: [variantSchema],
    status: {
      type: String,
      enum: ["unlisted", "listed"],
      default: "unlisted",
      index: true,
    },
  },
  { timestamps: true },
);

productSchema.pre("validate", function () {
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

  if (Array.isArray(this.variants)) {
    this.variants.forEach((variant) => {
      if (!variant.sku) {
        const colorCode = (variant.color?.name || "CLR")
          .replace(/[^a-zA-Z0-9]/g, "")
          .substring(0, 3)
          .toUpperCase();
        const sizeCode = (variant.size?.label || "SZ")
          .replace(/[^a-zA-Z0-9]/g, "")
          .toUpperCase();
        const rand = Math.floor(100 + Math.random() * 900);
        variant.sku = `${this.sku}-${colorCode}-${sizeCode}-${rand}`;
      }
    });
  }
});

productSchema.pre("save", function () {
  if (Array.isArray(this.variants) && this.variants.length > 0) {
    this.stock.inStock = this.variants.reduce(
      (sum, v) => sum + (v.stock?.inStock || 0),
      0,
    );
    this.stock.reserved = this.variants.reduce(
      (sum, v) => sum + (v.stock?.reserved || 0),
      0,
    );

    const lowestVariant = this.variants.reduce((min, v) =>
      v.price.discountedPrice < min.price.discountedPrice ? v : min,
    );
    this.price.basePrice = lowestVariant.price.basePrice;
    this.price.discountedPrice = lowestVariant.price.discountedPrice;
  }
});

productSchema.index({ "variants.sku": 1 }, { unique: true, sparse: true });
productSchema.index({ title: "text", description: "text" });

const productModel = new mongoose.model("product", productSchema);

export default productModel;
