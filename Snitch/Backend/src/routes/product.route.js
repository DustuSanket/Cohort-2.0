import { Router } from "express";
import multer from "multer";
import { identifySeller } from "../middlewares/auth.middleware.js";
import {
  createProduct,
  getSellerInventory,
  getAllProducts,
  seeProductDetails,
} from "../controllers/product.controller.js";
import { newProductValidator } from "../validators/product.validator.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, //5 MB,
  },
});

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
 * @route   GET /api/products/:sku
 * @desc    Any user can view the details of the products
 * @access  Public
 */
productRouter.get("/:slug", seeProductDetails);

export default productRouter;
