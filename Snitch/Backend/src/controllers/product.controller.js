import { uploadFile, deleteFile } from "../services/storage.service.js";
import productModel from "./../models/product.model.js";

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function createProduct(req, res) {
  const {
    title,
    description,
    category,
    sku,
    basePrice,
    discountedPrice,
    priceCurrency,
    inStock,
    status,
  } = req.body;

  const seller = req.user;
  let images = [];

  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "At least one product image is required",
        success: false,
      });
    }

    images = await Promise.all(
      req.files.map((file) =>
        uploadFile({
          buffer: file.buffer,
          fileName: file.originalname,
        }),
      ),
    );

    const finalDiscountedPrice =
      discountedPrice !== undefined && discountedPrice !== ""
        ? discountedPrice
        : basePrice;

    const product = await productModel.create({
      title,
      description,
      category,
      sku,
      seller: seller._id,
      price: {
        basePrice,
        discountedPrice: finalDiscountedPrice,
        currency: priceCurrency || "INR",
      },
      images,
      stock: {
        inStock: inStock ?? 0,
        reserved: 0,
      },
      status: status || "unlisted",
    });

    return res.status(201).json({
      message: "Product created successfully",
      success: true,
      product,
    });
  } catch (error) {
    if (images.length > 0) {
      await Promise.allSettled(
        images
          .filter((img) => img?.fileId)
          .map((img) => deleteFile(img.fileId)),
      );
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A product with this SKU already exists",
        success: false,
      });
    }

    console.error("Create Product Error:", error);
    return res.status(500).json({
      message: "Failed to create the product",
      success: false,
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function removeProduct(req, res) {
  const { slug } = req.params;
  const seller = req.user;

  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      seller: seller._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or you do not have permission to delete it",
      });
    }

    if (product.stock?.reserved > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete product while ${product.stock.reserved} unit(s) are reserved. Set status to "unlisted" instead.`,
      });
    }

    await product.deleteOne();

    if (product.images?.length > 0) {
      await Promise.allSettled(
        product.images
          .filter((img) => img?.fileId)
          .map((img) => deleteFile(img.fileId)),
      );
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      deletedSlug: product.slug,
    });
  } catch (error) {
    console.error("Remove Product Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove product",
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */

export async function updateProductDetails(req, res) {
  const { slug } = req.params;
  const seller = req.user;
  const {
    title,
    description,
    category,
    sku,
    basePrice,
    discountedPrice,
    priceCurrency,
    inStock,
    status,
    removedImageIds, // Optional: array or JSON string of fileIds to delete
  } = req.body;

  let newlyUploadedImages = [];

  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      seller: seller._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or you do not have permission to edit it",
      });
    }

    if (title !== undefined) product.title = title;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (sku !== undefined && sku !== "") product.sku = sku;
    if (status !== undefined && status !== "") product.status = status;

    const nextBasePrice =
      basePrice !== undefined && basePrice !== ""
        ? Number(basePrice)
        : product.price.basePrice;

    const nextDiscountedPrice =
      discountedPrice !== undefined && discountedPrice !== ""
        ? Number(discountedPrice)
        : basePrice !== undefined &&
            product.price.discountedPrice > nextBasePrice
          ? nextBasePrice
          : product.price.discountedPrice;

    if (nextDiscountedPrice > nextBasePrice) {
      return res.status(400).json({
        success: false,
        message: "Discounted price cannot exceed base price",
      });
    }

    product.price.basePrice = nextBasePrice;
    product.price.discountedPrice = nextDiscountedPrice;
    if (priceCurrency !== undefined && priceCurrency !== "") {
      product.price.currency = priceCurrency;
    }

    if (inStock !== undefined && inStock !== "") {
      product.stock.inStock = Number(inStock);
    }

    let idsToRemove = [];
    if (removedImageIds) {
      idsToRemove = Array.isArray(removedImageIds)
        ? removedImageIds
        : JSON.parse(removedImageIds);
    }

    const remainingImages = product.images.filter(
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

    const finalImages = [...remainingImages, ...newlyUploadedImages];
    if (finalImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Product must have at least one image",
      });
    }

    product.images = finalImages;

    await product.save();

    if (idsToRemove.length > 0) {
      await Promise.allSettled(idsToRemove.map((fileId) => deleteFile(fileId)));
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    if (newlyUploadedImages.length > 0) {
      await Promise.allSettled(
        newlyUploadedImages
          .filter((img) => img?.fileId)
          .map((img) => deleteFile(img.fileId)),
      );
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists",
      });
    }

    console.error("Update Product Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function getSellerInventory(req, res) {
  try {
    const seller = req.user;

    const inventory = await productModel
      .find({ seller: seller._id })
      .populate("category", "title slug")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      message:
        inventory.length === 0
          ? "No inventory items found"
          : "Inventory fetched successfully",
      success: true,
      inventory,
    });
  } catch (error) {
    console.error("Get Seller Inventory Error:", error);
    return res.status(500).json({
      message: "Failed to fetch the inventory",
      success: false,
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function getAllProducts(req, res) {
  try {
    const products = await productModel
      .find({ status: "listed" })
      .populate("category", "title slug")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      message:
        products.length === 0
          ? "No products available"
          : "Products fetched successfully",
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get All Products Error:", error);
    return res.status(500).json({
      message: "Server failure",
      success: false,
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function getProductDetails(req, res) {
  try {
    const { slug } = req.params;
    const product = await productModel
      .findOne({
        slug: slug.toLowerCase(),
        status: "listed",
      })
      .populate("category", "title slug")
      .populate("seller", "name")
      .lean();

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (err) {
    console.error("Get Product Details Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details",
    });
  }
}

/**
 * @desc    Controller description
 * @route   GET /api/
 * @access  Private
 */
export async function getSellerProductDetails(req, res) {
  try {
    const { slug } = req.params;
    const seller = req.user;

    const product = await productModel
      .findOne({
        slug: slug.toLowerCase(),
        seller: seller._id,
      })
      .populate("category", "title slug")
      .lean();

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (err) {
    console.error("Get Seller Product Details Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details",
    });
  }
}
