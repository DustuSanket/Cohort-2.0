import { Router } from "express";
import { identifyUser } from "../middlewares/auth.middleware.js";
import {
  addAddress,
  getUserAddresses,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "../controllers/address.controller.js";
import {
  addAddressValidator,
  updateAddressValidator,
  addressIdValidator,
} from "../validators/address.validator.js";

const addressRouter = Router();

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
addressRouter.get("/", identifyUser, getUserAddresses);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
addressRouter.post("/", identifyUser, addAddressValidator, addAddress);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
addressRouter.patch(
  "/:addressId",
  identifyUser,
  updateAddressValidator,
  updateAddress,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
addressRouter.patch(
  "/:addressId/default",
  identifyUser,
  addressIdValidator,
  setDefaultAddress,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
addressRouter.delete(
  "/:addressId",
  identifyUser,
  addressIdValidator,
  deleteAddress,
);

export default addressRouter;
