import { body, validationResult } from "express-validator";

function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

export const newProductValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),

  body("description").trim().notEmpty().withMessage("Description is required"),

  body("category")
    .notEmpty()
    .withMessage("Category ID is required")
    .isMongoId()
    .withMessage("Invalid Category ID"),

  body("inStock")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isInt({ min: 0 })
    .withMessage("Initial stock must be a non-negative integer")
    .toInt(),

  body("sku")
    .optional({ values: "falsy" })
    .trim()
    .isString()
    .withMessage("SKU must be a string"),

  body("basePrice")
    .notEmpty()
    .withMessage("Base price is required")
    .isFloat({ min: 0 })
    .withMessage("Base price must be a positive number")
    .toFloat(),

  body("discountedPrice")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a positive number")
    .toFloat()
    .custom((value, { req }) => {
      const base = parseFloat(req.body.basePrice);
      if (!Number.isNaN(base) && value > base) {
        throw new Error("Discounted price cannot exceed base price");
      }
      return true;
    }),

  body("priceCurrency")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isIn(["USD", "INR", "EUR", "JPY", "GBP"])
    .withMessage("Currency must be one of USD, INR, EUR, JPY, or GBP"),

  body("status")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isIn(["unlisted", "listed"])
    .withMessage("Invalid product status"),

  validateResult,
];

export const updateProductValidator = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty"),

  body("category")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isMongoId()
    .withMessage("Invalid Category ID"),

  body("inStock")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer")
    .toInt(),

  body("sku")
    .optional({ values: "falsy" })
    .trim()
    .isString()
    .withMessage("SKU must be a string"),

  body("basePrice")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 0 })
    .withMessage("Base price must be a positive number")
    .toFloat(),

  body("discountedPrice")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a positive number")
    .toFloat(),

  body("priceCurrency")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isIn(["USD", "INR", "EUR", "JPY", "GBP"])
    .withMessage("Invalid currency"),

  body("status")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isIn(["unlisted", "listed"])
    .withMessage("Invalid product status"),

  validateResult,
];
