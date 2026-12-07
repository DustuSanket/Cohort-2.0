import { uploadFile, deleteFile } from "../services/storage.service.js";
import productModel from "./../models/product.model.js";

function normalizeAttrs(attrs) {
  // Normalize custom attributes so duplicate-variant comparisons are stable and case-insensitive.
  if (!attrs) return "{}";
  const obj = attrs instanceof Map ? Object.fromEntries(attrs) : attrs;
  const sorted = Object.keys(obj)
    .sort()
    .reduce((acc, k) => {
      acc[k.trim().toLowerCase()] = String(obj[k]).trim().toLowerCase();
      return acc;
    }, {});
  return JSON.stringify(sorted);
}

/**
 * @desc Add a variant to a seller-owned product after checking for duplicate combinations.
 * @route POST /api/products/variants/:slug
 * @access Private (Seller)
 */
export async function addProductVariants(req, res) {
  const { slug } = req.params;
  const files = req.files;
  const {
    sku,
    sizeLabel,
    sizeInches,
    colorName,
    colorHex,
    customAttributes = {},
    basePrice,
    discountedPrice,
    inStock,
  } = req.body;

  let images = [];

  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      seller: req.user._id,
    });
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
      });
    }

    const sanitizedCustomAttrs = Object.entries(customAttributes).reduce(
      (acc, [k, v]) => {
        acc[k.trim().toLowerCase()] = v.trim();
        return acc;
      },
      {},
    );

    const incomingSignature = normalizeAttrs(sanitizedCustomAttrs);
    const duplicateCombo = product.variants.some(
      (v) =>
        v.size.label === sizeLabel.toUpperCase() &&
        v.color.name.toLowerCase() === colorName.trim().toLowerCase() &&
        normalizeAttrs(v.customAttributes) === incomingSignature,
    );

    if (duplicateCombo) {
      return res.status(409).json({
        success: false,
        message: "A variant with these exact attributes already exists",
      });
    }

    if (files && files.length > 0) {
      images = await Promise.all(
        files.map(async (file) => {
          const image = await uploadFile({
            buffer: file.buffer,
            fileName: file.originalname,
          });
          return image;
        }),
      );
    }
    const finalSizeLabel = sizeLabel ? sizeLabel.trim().toUpperCase() : "FREE";

    const finalSizeInches =
      sizeInches !== undefined && sizeInches !== "" ? Number(sizeInches) : 0;

    const finalColorName = colorName ? colorName.trim() : "Standard";

    const finalBasePrice =
      basePrice !== undefined ? basePrice : product.price.basePrice;

    const finalDiscountedPrice =
      discountedPrice !== undefined
        ? discountedPrice
        : basePrice !== undefined &&
            product.price.discountedPrice > finalBasePrice
          ? finalBasePrice
          : product.price.discountedPrice;

    if (finalDiscountedPrice > finalBasePrice) {
      if (images.length > 0) {
        await Promise.allSettled(
          images
            .filter((img) => img?.fileId)
            .map((img) => deleteFile(img.fileId)),
        );
      }
      return res.status(400).json({
        success: false,
        message: "Discounted price cannot exceed base price",
      });
    }

    product.variants.push({
      sku,
      size: {
        label: finalSizeLabel,
        inches: finalSizeInches,
      },
      color: {
        name: finalColorName,
        ...(colorHex ? { hex: colorHex } : {}),
      },
      images,
      price: {
        basePrice: finalBasePrice,
        discountedPrice: finalDiscountedPrice,
        currency: product.price.currency,
      },
      stock: {
        inStock: inStock ?? 0,
        reserved: 0,
      },
      customAttributes: sanitizedCustomAttrs,
    });

    await product.save();

    return res.status(201).json({
      success: true,
      message: "Product variant added successfully",
      product,
    });
  } catch (err) {
    if (images.length > 0) {
      await Promise.allSettled(
        images
          .filter((img) => img?.fileId)
          .map((img) => deleteFile(img.fileId)),
      );
    }

    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists",
      });
    }

    console.error("New Product Variants Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create product variant",
    });
  }
}

/**
 * @desc Remove a variant from a seller-owned product, preserving shared images and at least one variant.
 * @route DELETE /api/products/variants/:slug/:variantId
 * @access Private (Seller)
 */
export async function removeProductVariant(req, res) {
  const { slug, variantId } = req.params;

  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      seller: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.variants.length <= 1) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete the only variant. Every product must have at least one variant.",
      });
    }

    const variant = product.variants.id(variantId);
    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found",
      });
    }

    if (variant.stock?.reserved > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete variant while ${variant.stock.reserved} unit(s) are reserved`,
      });
    }

    const variantImageIds = (variant.images || [])
      .map((img) => img?.fileId)
      .filter(Boolean);

    variant.deleteOne();

    // Triggers productSchema.pre("save") to recalculate parent stock & lowest price
    await product.save();

    if (variantImageIds.length > 0) {
      const stillReferencedIds = new Set([
        ...(product.images || []).map((img) => img.fileId),
        ...(product.variants || []).flatMap((v) =>
          v.images.map((img) => img.fileId),
        ),
      ]);

      const safeToDeleteIds = variantImageIds.filter(
        (id) => !stillReferencedIds.has(id),
      );

      if (safeToDeleteIds.length > 0) {
        await Promise.allSettled(
          safeToDeleteIds.map((fileId) => deleteFile(fileId)),
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Variant deleted successfully",
      product,
    });
  } catch (err) {
    console.error("Remove Product Variant Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to remove product variant",
    });
  }
}

/**
 * @desc Update a seller-owned product variant's attributes, price, stock, and images.
 * @route PATCH /api/products/variants/:slug/:variantId
 * @access Private (Seller)
 */
export async function updateProductVariant(req, res) {
  const { slug, variantId } = req.params;
  const {
    sku,
    sizeLabel,
    sizeInches,
    colorName,
    colorHex,
    customAttributes,
    basePrice,
    discountedPrice,
    inStock,
    removedImageIds,
  } = req.body;

  let newlyUploadedImages = [];

  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      seller: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const variant = product.variants.id(variantId);
    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found",
      });
    }

    // 1. Handle empty strings vs undefined cleanly for non-sized items (e.g., mufflers)
    const nextSizeLabel =
      sizeLabel === undefined
        ? variant.size.label
        : sizeLabel.trim()
          ? sizeLabel.trim().toUpperCase()
          : "FREE";

    const nextColorName =
      colorName === undefined
        ? variant.color.name
        : colorName.trim()
          ? colorName.trim()
          : "Standard";

    let nextCustomAttrs =
      variant.customAttributes instanceof Map
        ? Object.fromEntries(variant.customAttributes)
        : { ...(variant.customAttributes || {}) };

    // 2. Safely handle object, JSON string, or empty string (to clear attributes)
    if (customAttributes !== undefined) {
      if (customAttributes === "" || customAttributes === null) {
        nextCustomAttrs = {};
      } else {
        const parsedAttrs =
          typeof customAttributes === "string"
            ? JSON.parse(customAttributes)
            : customAttributes;

        nextCustomAttrs = Object.entries(parsedAttrs).reduce((acc, [k, v]) => {
          if (k.trim() && String(v).trim()) {
            acc[k.trim().toLowerCase()] = String(v).trim();
          }
          return acc;
        }, {});
      }
    }

    const incomingSignature = normalizeAttrs(nextCustomAttrs);

    // Block collisions with any other variant on the same product
    const duplicateCombo = product.variants.some(
      (v) =>
        v._id.toString() !== variantId &&
        v.size.label === nextSizeLabel &&
        v.color.name.toLowerCase() === nextColorName.toLowerCase() &&
        normalizeAttrs(v.customAttributes) === incomingSignature,
    );

    if (duplicateCombo) {
      return res.status(409).json({
        success: false,
        message: "Another variant with these exact attributes already exists",
      });
    }

    if (sku !== undefined && sku.trim() !== "") variant.sku = sku.trim();
    variant.size.label = nextSizeLabel;

    // 3. Reset inches to 0 if cleared or if sizeLabel is switched to "FREE"
    if (sizeInches !== undefined) {
      variant.size.inches =
        sizeInches === "" || nextSizeLabel === "FREE" ? 0 : Number(sizeInches);
    } else if (nextSizeLabel === "FREE") {
      variant.size.inches = 0;
    }

    variant.color.name = nextColorName;
    if (colorHex !== undefined && colorHex.trim() !== "") {
      variant.color.hex = colorHex.trim();
    }
    if (customAttributes !== undefined) {
      variant.customAttributes = nextCustomAttrs;
    }

    const nextBasePrice =
      basePrice !== undefined && basePrice !== ""
        ? Number(basePrice)
        : variant.price.basePrice;

    const nextDiscountedPrice =
      discountedPrice !== undefined && discountedPrice !== ""
        ? Number(discountedPrice)
        : basePrice !== undefined &&
            variant.price.discountedPrice > nextBasePrice
          ? nextBasePrice
          : variant.price.discountedPrice;

    if (nextDiscountedPrice > nextBasePrice) {
      return res.status(400).json({
        success: false,
        message: "Discounted price cannot exceed base price",
      });
    }

    variant.price.basePrice = nextBasePrice;
    variant.price.discountedPrice = nextDiscountedPrice;

    if (inStock !== undefined && inStock !== "") {
      variant.stock.inStock = Number(inStock);
    }

    let idsToRemove = [];
    if (removedImageIds) {
      idsToRemove = Array.isArray(removedImageIds)
        ? removedImageIds
        : JSON.parse(removedImageIds);
    }

    const remainingImages = variant.images.filter(
      (img) => !idsToRemove.includes(img.fileId),
    );

    if (req.files && req.files.length > 0) {
      newlyUploadedImages = await Promise.all(
        req.files.map((file) =>
          uploadFile({
            buffer: file.buffer,
            fileName: file.originalname,
          }),
        ),
      );
    }

    variant.images = [...remainingImages, ...newlyUploadedImages];

    // Triggers productSchema.pre("save") to sync parent stock & lowest price
    await product.save();

    // Only delete removed files from ImageKit if not shared with parent product or other variants
    if (idsToRemove.length > 0) {
      const stillReferencedIds = new Set([
        ...(product.images || []).map((img) => img.fileId),
        ...(product.variants || []).flatMap((v) =>
          v.images.map((img) => img.fileId),
        ),
      ]);

      const safeToDeleteIds = idsToRemove.filter(
        (id) => !stillReferencedIds.has(id),
      );

      if (safeToDeleteIds.length > 0) {
        await Promise.allSettled(
          safeToDeleteIds.map((fileId) => deleteFile(fileId)),
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Product variant updated successfully",
      product,
    });
  } catch (err) {
    if (newlyUploadedImages.length > 0) {
      await Promise.allSettled(
        newlyUploadedImages
          .filter((img) => img?.fileId)
          .map((img) => deleteFile(img.fileId)),
      );
    }

    if (err instanceof SyntaxError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format in customAttributes or removedImageIds",
      });
    }

    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A variant with this SKU already exists",
      });
    }

    console.error("Update Product Variant Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update product variant",
    });
  }
}
