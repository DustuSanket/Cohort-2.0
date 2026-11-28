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
 * @desc    Seller can create new category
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
 * @desc    Seller can transfer products of a category to another new or existing one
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
 * @desc    Seller can see the categories created by them
 * @access  Private
 */
categoryRouter.get("/my-categories", identifySeller, getSellerCategories);

/**
 * @route   GET /api/category/
 * @desc    Any user can see all the categories create
 * @access  Public
 */
categoryRouter.get("/", getAllCategories);

export default categoryRouter;
