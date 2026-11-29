import { body, validationResult, param } from "express-validator";

function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

const variantAttributeRules = [
  body("sizeLabel")
    .trim()
    .notEmpty()
    .withMessage("Size label (e.g., XS, S, M, L, XL) is required")
    .isString()
    .toUpperCase(),

  body("sizeInches")
    .notEmpty()
    .withMessage("Size in inches (e.g., 36, 38) is required")
    .isFloat({ min: 1 })
    .withMessage("Size in inches must be a positive number")
    .toFloat(),

  body("colorName")
    .trim()
    .notEmpty()
    .withMessage("Color name is required")
    .isString(),

  body("colorHex")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
    .withMessage("Color hex must be a valid hex code (e.g., #000000)"),

  body("customAttributes")
    .optional({ values: "falsy" })
    .customSanitizer((value) => {
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          throw new Error("customAttributes must be valid JSON");
        }
      }
      return value;
    })
    .custom((value) => {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error("customAttributes must be a key-value object");
      }

      const reservedKeys = [
        "size",
        "sizelabel",
        "sizeinches",
        "color",
        "colorname",
        "colorhex",
      ];
      for (const [key, val] of Object.entries(value)) {
        const cleanKey = key.trim().toLowerCase();
        if (!cleanKey) {
          throw new Error("Custom attribute name cannot be empty");
        }
        if (reservedKeys.includes(cleanKey)) {
          throw new Error(`"${key}" is already a default attribute`);
        }
        if (typeof val !== "string" || !val.trim()) {
          throw new Error(`Value for "${key}" must be a non-empty string`);
        }
      }
      return true;
    }),
];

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
  body("sku").optional({ values: "falsy" }).trim().isString(),
  body("variantSku")
    .optional({ values: "falsy" })
    .trim()
    .isString()
    .toUpperCase(),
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
  ...variantAttributeRules,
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

export const addVariantValidator = [
  body("sizeLabel")
    .trim()
    .notEmpty()
    .withMessage("Size label (e.g., XS, S, M, L, XL) is required")
    .isString()
    .toUpperCase(),

  body("sizeInches")
    .notEmpty()
    .withMessage("Size in inches (e.g., 36, 38) is required")
    .isFloat({ min: 1 })
    .withMessage("Size in inches must be a positive number")
    .toFloat(),

  body("colorName")
    .trim()
    .notEmpty()
    .withMessage("Color name is required")
    .isString(),

  body("colorHex")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
    .withMessage("Color hex must be a valid hex code (e.g., #000000)"),

  body("customAttributes")
    .optional({ values: "falsy" })
    .customSanitizer((value) => {
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          throw new Error("customAttributes must be valid JSON");
        }
      }
      return value;
    })
    .custom((value) => {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error("customAttributes must be a key-value object");
      }

      const reservedKeys = [
        "size",
        "sizelabel",
        "sizeinches",
        "color",
        "colorname",
        "colorhex",
      ];
      for (const [key, val] of Object.entries(value)) {
        const cleanKey = key.trim().toLowerCase();
        if (!cleanKey) {
          throw new Error("Custom attribute name cannot be empty");
        }
        if (reservedKeys.includes(cleanKey)) {
          throw new Error(`"${key}" is already a default attribute`);
        }
        if (typeof val !== "string" || !val.trim()) {
          throw new Error(`Value for "${key}" must be a non-empty string`);
        }
      }
      return true;
    }),

  body("sku").optional({ values: "falsy" }).trim().isString().toUpperCase(),

  body("basePrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("Base price must be a non-negative number")
    .toFloat(),

  body("discountedPrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a non-negative number")
    .toFloat()
    .custom((value, { req }) => {
      if (
        req.body.basePrice !== undefined &&
        req.body.basePrice !== "" &&
        value > Number(req.body.basePrice)
      ) {
        throw new Error("Discounted price cannot exceed base price");
      }
      return true;
    }),

  body("inStock")
    .optional({ values: "falsy" })
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer")
    .toInt(),

  validateResult,
];

export const updateProductVariantValidator = [
  param("variantId").isMongoId().withMessage("Invalid Variant ID"),

  body("sizeLabel")
    .optional({ values: "undefined" })
    .trim()
    .notEmpty()
    .withMessage("Size label cannot be empty")
    .isString()
    .toUpperCase(),

  body("sizeInches")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 1 })
    .withMessage("Size in inches must be a positive number")
    .toFloat(),

  body("colorName")
    .optional({ values: "undefined" })
    .trim()
    .notEmpty()
    .withMessage("Color name cannot be empty")
    .isString(),

  body("colorHex")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
    .withMessage("Color hex must be a valid hex code (e.g., #000000)"),

  body("customAttributes")
    .optional({ values: "undefined" })
    .customSanitizer((value) => {
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          throw new Error("customAttributes must be valid JSON");
        }
      }
      return value;
    })
    .custom((value) => {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error("customAttributes must be a key-value object");
      }

      const reservedKeys = [
        "size",
        "sizelabel",
        "sizeinches",
        "color",
        "colorname",
        "colorhex",
      ];
      for (const [key, val] of Object.entries(value)) {
        const cleanKey = key.trim().toLowerCase();
        if (!cleanKey) {
          throw new Error("Custom attribute name cannot be empty");
        }
        if (reservedKeys.includes(cleanKey)) {
          throw new Error(`"${key}" is already a default attribute`);
        }
        if (typeof val !== "string" || !val.trim()) {
          throw new Error(`Value for "${key}" must be a non-empty string`);
        }
      }
      return true;
    }),

  body("sku").optional({ values: "falsy" }).trim().isString().toUpperCase(),

  body("basePrice")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 0 })
    .withMessage("Base price must be a non-negative number")
    .toFloat(),

  body("discountedPrice")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isFloat({ min: 0 })
    .withMessage("Discounted price must be a non-negative number")
    .toFloat()
    .custom((value, { req }) => {
      if (
        req.body.basePrice !== undefined &&
        req.body.basePrice !== "" &&
        value > Number(req.body.basePrice)
      ) {
        throw new Error("Discounted price cannot exceed base price");
      }
      return true;
    }),

  body("inStock")
    .optional({ values: "undefined" })
    .if((val) => val !== "")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer")
    .toInt(),

  validateResult,
];
