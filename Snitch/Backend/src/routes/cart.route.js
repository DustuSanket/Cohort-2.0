import { Router } from "express";
import { identifyUser } from "../middlewares/auth.middleware.js";
import {
  addToCart,
  getCart,
  updateCartItemQuantity,
  removeFromCart,
} from "../controllers/cart.controller.js";
import {
  addToCartValidator,
  updateCartValidator,
  removeFromCartValidator,
} from "../validators/cart.validator.js";

const cartRouter = Router();

/**
 * @route   POST /api/cart/add/:slug/:variantId
 * @desc    Add a listed product variant to the authenticated user's cart.
 * @access  Private
 */
cartRouter.post(
  "/add/:slug/:variantId",
  identifyUser,
  addToCartValidator,
  addToCart,
);

/**
 * @route   PATCH /api/cart/update/:itemId
 * @desc    Update a cart item's quantity, subject to current stock availability.
 * @access  Private
 */
cartRouter.patch(
  "/update/:itemId",
  identifyUser,
  updateCartValidator,
  updateCartItemQuantity,
);

/**
 * @route   DELETE /api/cart/remove/:itemId
 * @desc    Remove an item from the authenticated user's cart.
 * @access  Private
 */
cartRouter.delete(
  "/remove/:itemId/",
  identifyUser,
  removeFromCartValidator,
  removeFromCart,
);

/**
 * @route   GET /api/cart/
 * @desc    Fetch the authenticated user's cart.
 * @access  Private
 */
cartRouter.get("/", identifyUser, getCart);

export default cartRouter;
