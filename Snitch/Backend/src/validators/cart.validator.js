import { param, body, validationResult } from "express-validator";

function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

const itemIdRule = param("itemId")
  .trim()
  .notEmpty()
  .withMessage("Cart item ID is required")
  .isMongoId()
  .withMessage("Invalid cart item ID format");

export const addToCartValidator = [
  param("slug")
    .trim()
    .notEmpty()
    .withMessage("Product slug is required")
    .isString()
    .withMessage("Product slug must be a string"),
  param("variantId")
    .trim()
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid variant ID format"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer (at least 1)")
    .toInt(),

  validateResult,
];

export const updateCartValidator = [
  itemIdRule,
  body("action")
    .optional()
    .trim()
    .isIn(["increment", "decrement"])
    .withMessage("Action must be either 'increment' or 'decrement'"),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be 0 or a positive integer")
    .toInt(),
  body().custom((value) => {
    const hasAction = value?.action !== undefined;
    const hasQuantity = value?.quantity !== undefined;
    if (!hasAction && !hasQuantity) {
      throw new Error(
        "Either 'action' ('increment' | 'decrement') or 'quantity' is required",
      );
    }
    if (hasAction && hasQuantity) {
      throw new Error("Provide either 'action' or 'quantity', not both");
    }
    return true;
  }),
  validateResult,
];

export const removeFromCartValidator = [itemIdRule, validateResult];
