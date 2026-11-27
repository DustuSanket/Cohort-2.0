import { body, validationResult } from "express-validator";

function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

export const createCategoryValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Category title is required")
    .isLength({ min: 2, max: 60 })
    .withMessage("Category title must be between 2 and 60 characters"),

  body("parentCategory")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid parent category ID"),

  validateResult,
];

export const transferCategoryValidator = [
  body("fromCategory")
    .notEmpty()
    .withMessage("Source category ID is required")
    .isMongoId()
    .withMessage("Invalid source category ID"),

  body("toCategory")
    .notEmpty()
    .withMessage("Destination category ID is required")
    .isMongoId()
    .withMessage("Invalid destination category ID"),

  validateResult,
];
