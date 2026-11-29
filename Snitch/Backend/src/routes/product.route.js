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
 * @desc    Seller can create a new product
 * @access  Private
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
 * @route   GET /api/products/
 * @desc    Any user can see all the products
 * @access  Public
 */
productRouter.get("/", getAllProducts);

/**
 * @route   GET /api/products/inventory
 * @desc    Seller can see their Product inventory
 * @access  Private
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
 * @desc    Any user can view the details of the listed products
 * @access  Public
 */
productRouter.get("/:slug", getProductDetails);

export default productRouter;
