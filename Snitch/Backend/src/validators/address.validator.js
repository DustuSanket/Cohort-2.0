import { body, param } from "express-validator";
import { validateResult } from "../middlewares/validator.middleware.js";

const indianPhoneRegex = /^[6-9]\d{9}$/;
const indianPincodeRegex = /^[1-9][0-9]{5}$/;

export const addressIdValidator = [
  param("addressId")
    .trim()
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),

  validateResult,
];

export const addAddressValidator = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(indianPhoneRegex)
    .withMessage("Enter a valid 10-digit Indian mobile number"),

  body("alternatePhone")
    .optional({ values: "falsy" })
    .trim()
    .matches(indianPhoneRegex)
    .withMessage("Enter a valid 10-digit Indian alternate mobile number"),

  body("addressLine1")
    .trim()
    .notEmpty()
    .withMessage("House/Flat/Building details are required")
    .isLength({ max: 200 })
    .withMessage("Address line 1 cannot exceed 200 characters"),

  body("addressLine2")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Address line 2 cannot exceed 200 characters"),

  body("landmark")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Landmark cannot exceed 120 characters"),

  body("city")
    .trim()
    .notEmpty()
    .withMessage("City/Town is required")
    .isLength({ max: 80 })
    .withMessage("City cannot exceed 80 characters"),

  body("district")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("District cannot exceed 80 characters"),

  body("state")
    .trim()
    .notEmpty()
    .withMessage("State is required")
    .isLength({ max: 80 })
    .withMessage("State cannot exceed 80 characters"),

  body("pincode")
    .trim()
    .notEmpty()
    .withMessage("Pincode is required")
    .matches(indianPincodeRegex)
    .withMessage("Enter a valid 6-digit Indian pincode"),

  body("addressType")
    .optional()
    .trim()
    .isIn(["home", "work", "other"])
    .withMessage("Address type must be 'home', 'work', or 'other'"),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be a boolean")
    .toBoolean(),

  validateResult,
];

export const updateAddressValidator = [
  param("addressId")
    .trim()
    .notEmpty()
    .withMessage("Address ID is required")
    .isMongoId()
    .withMessage("Invalid address ID format"),

  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters"),

  body("phone")
    .optional()
    .trim()
    .matches(indianPhoneRegex)
    .withMessage("Enter a valid 10-digit Indian mobile number"),

  body("alternatePhone")
    .optional({ values: "falsy" })
    .trim()
    .matches(indianPhoneRegex)
    .withMessage("Enter a valid 10-digit Indian alternate mobile number"),

  body("addressLine1")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Address line 1 cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Address line 1 cannot exceed 200 characters"),

  body("addressLine2")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Address line 2 cannot exceed 200 characters"),

  body("landmark")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Landmark cannot exceed 120 characters"),

  body("city")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("City cannot be empty")
    .isLength({ max: 80 }),

  body("district").optional({ values: "falsy" }).trim().isLength({ max: 80 }),

  body("state")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("State cannot be empty")
    .isLength({ max: 80 }),

  body("pincode")
    .optional()
    .trim()
    .matches(indianPincodeRegex)
    .withMessage("Enter a valid 6-digit Indian pincode"),

  body("addressType")
    .optional()
    .trim()
    .isIn(["home", "work", "other"])
    .withMessage("Address type must be 'home', 'work', or 'other'"),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be a boolean")
    .toBoolean(),

  validateResult,
];
