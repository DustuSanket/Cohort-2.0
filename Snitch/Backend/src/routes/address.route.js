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
 * @route   GET /api/addresses
 * @desc    Fetch the authenticated user's saved addresses.
 * @access  Private
 */
addressRouter.get("/", identifyUser, getUserAddresses);

/**
 * @route   POST /api/addresses
 * @desc    Add a saved address for the authenticated user.
 * @access  Private
 */
addressRouter.post("/", identifyUser, addAddressValidator, addAddress);

/**
 * @route   PATCH /api/addresses/:addressId
 * @desc    Update an address owned by the authenticated user.
 * @access  Private
 */
addressRouter.patch(
  "/:addressId",
  identifyUser,
  updateAddressValidator,
  updateAddress,
);

/**
 * @route   PATCH /api/addresses/:addressId/default
 * @desc    Set an owned address as the default address.
 * @access  Private
 */
addressRouter.patch(
  "/:addressId/default",
  identifyUser,
  addressIdValidator,
  setDefaultAddress,
);

/**
 * @route   DELETE /api/addresses/:addressId
 * @desc    Delete an address owned by the authenticated user.
 * @access  Private
 */
addressRouter.delete(
  "/:addressId",
  identifyUser,
  addressIdValidator,
  deleteAddress,
);

export default addressRouter;
