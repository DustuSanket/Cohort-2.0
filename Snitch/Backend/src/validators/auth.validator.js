import { body, validationResult } from "express-validator";

function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

export const registerValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name required")
    .isString()
    .withMessage("Invalid name")
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters long"),
  body("email").notEmpty().isEmail().withMessage("Invalid Email Format"),
  body("contact")
    .notEmpty()
    .withMessage("Contact is required")
    .matches(/^\d{10}$/)
    .withMessage("Contact must be a 10-digit number"),
  body("password")
    .notEmpty()
    .withMessage("Password can't be empty")
    .isLength({ min: 6 })
    .withMessage("Password must be at least of 6 characters long"),
  body("isSeller").isBoolean().withMessage("isSeller must be a boolean value"),

  validateResult,
];

export const loginValidator = [
  body("identifier")
    .notEmpty()
    .withMessage("Email or Contact is required")
    .custom((value) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isContact = /^\d{10}$/.test(value);

      if (!isEmail && !isContact) {
        throw new Error(
          "Identifier must be a valid email or 10-digit contact number",
        );
      }
      return true;
    }),

  body("password").notEmpty().withMessage("Password can't be empty"),

  validateResult,
];
