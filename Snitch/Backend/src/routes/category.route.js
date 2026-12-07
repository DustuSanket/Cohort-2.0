import { Router } from "express";
import { identifySeller } from "../middlewares/auth.middleware.js";
import {
  createNewCategory,
  transferCategoryProducts,
  getAllCategories,
  getSellerCategories,
} from "../controllers/category.controller.js";
import {
  createCategoryValidator,
  transferCategoryValidator,
} from "../validators/category.validator.js";

const categoryRouter = Router();

/**
 * @route   POST /api/category/new
 * @desc    Create a category for the authenticated seller.
 * @access  Private
 */
categoryRouter.post(
  "/new",
  identifySeller,
  createCategoryValidator,
  createNewCategory,
);

/**
 * @route   PATCH /api/category/transfer-products
 * @desc    Transfer the seller's products from one category to another.
 * @access  Private
 */
categoryRouter.patch(
  "/transfer-products",
  identifySeller,
  transferCategoryValidator,
  transferCategoryProducts,
);

/**
 * @route   GET /api/category/my-categories
 * @desc    Fetch categories created by the authenticated seller.
 * @access  Private
 */
categoryRouter.get("/my-categories", identifySeller, getSellerCategories);

/**
 * @route   GET /api/category/
 * @desc    Fetch all categories.
 * @access  Public
 */
categoryRouter.get("/", getAllCategories);

export default categoryRouter;
