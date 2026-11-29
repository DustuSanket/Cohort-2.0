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
 * @desc    Add a new variant to a product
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
 * @desc    Update an existing variant on a product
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
 * @desc    Delete a variant from a product
 * @access  Private (Seller)
 */
variantRouter.delete("/:slug/:variantId", identifySeller, removeProductVariant);

export default variantRouter;
