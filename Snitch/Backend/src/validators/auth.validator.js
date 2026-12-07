import { body } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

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

export const updateProfileValidator = [
  body("name")
    .optional()
    .isString()
    .withMessage("Invalid name")
    .trim()
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters long"),

  body("contact")
    .optional({ checkFalsy: true })
    .matches(/^\d{10}$/)
    .withMessage("Contact must be a 10-digit number"),

  validateResult,
];

export const passwordValidator = [
  body("currentPassword")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Invalid current password"),

  body("newPassword")
    .notEmpty()
    .withMessage("New password can't be empty")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long"),

  body("confirmPassword")
    .optional()
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),

  validateResult,
];
