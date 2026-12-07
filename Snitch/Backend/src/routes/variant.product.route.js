import { Router } from "express";
import { identifySeller } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  addProductVariants,
  updateProductVariant,
  removeProductVariant,
} from "../controllers/variant.controller.js";
import {
  addVariantValidator,
  updateProductVariantValidator,
} from "../validators/product.validator.js";

const variantRouter = Router();

/**
 * @route   POST /api/products/variants/:slug
 * @desc    Add a variant to a seller-owned product.
 * @access  Private (Seller)
 */
variantRouter.post(
  "/:slug",
  identifySeller,
  upload.array("images", 7),
  addVariantValidator,
  addProductVariants,
);

/**
 * @route   PATCH /api/products/variants/:slug/:variantId
 * @desc    Update a variant on a seller-owned product.
 * @access  Private (Seller)
 */
variantRouter.patch(
  "/:slug/:variantId",
  identifySeller,
  upload.array("images", 7),
  updateProductVariantValidator,
  updateProductVariant,
);

/**
 * @route   DELETE /api/products/variants/:slug/:variantId
 * @desc    Delete a variant from a seller-owned product.
 * @access  Private (Seller)
 */
variantRouter.delete("/:slug/:variantId", identifySeller, removeProductVariant);

export default variantRouter;
