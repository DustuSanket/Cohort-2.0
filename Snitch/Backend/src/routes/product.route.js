import { Router } from "express";
import { identifySeller } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  createProduct,
  getSellerInventory,
  getAllProducts,
  getProductDetails,
  removeProduct,
  updateProductDetails,
  getSellerProductDetails,
} from "../controllers/product.controller.js";

import {
  newProductValidator,
  updateProductValidator,
} from "../validators/product.validator.js";

const productRouter = Router();

/**
 * @route   POST /api/products/new
 * @desc    Create a product with its initial variant and uploaded images.
 * @access  Private (Seller)
 */
productRouter.post(
  "/new",
  identifySeller,
  upload.array("images", 7),
  newProductValidator,
  createProduct,
);

/**
 * @route PATCH /api/products/update/:slug
 * @desc Update a seller-owned product and optionally replace its images.
 * @access Private (Seller)
 */
productRouter.patch(
  "/update/:slug",
  identifySeller,
  upload.array("images", 7),
  updateProductValidator,
  updateProductDetails,
);

/**
 * @route DELETE /api/products/remove/:slug
 * @desc Remove a seller-owned product.
 * @access Private (Seller)
 */
productRouter.delete("/remove/:slug", identifySeller, removeProduct);

/**
 * @route   GET /api/products
 * @desc    Fetch all publicly listed products.
 * @access  Public
 */
productRouter.get("/", getAllProducts);

/**
 * @route   GET /api/products/inventory
 * @desc    Fetch inventory belonging to the authenticated seller.
 * @access  Private (Seller)
 */
productRouter.get("/inventory", identifySeller, getSellerInventory);

/**
 * @route GET /api/products/inventory/:slug
 * @desc Fetch details for one seller-owned product.
 * @access Private (Seller)
 */
productRouter.get("/inventory/:slug", identifySeller, getSellerProductDetails);

/**
 * @route   GET /api/products/:slug
 * @desc    Fetch details for one publicly listed product.
 * @access  Public
 */
productRouter.get("/:slug", getProductDetails);

export default productRouter;
