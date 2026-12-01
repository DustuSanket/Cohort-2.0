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
 * @desc    Creates a cart for user & adds item to cart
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
 * @desc    updates the quantity of items available in cart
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
 * @desc    Let's user remove a item from cart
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
 * @desc    Fetches The cart for user
 * @access  Private
 */
cartRouter.get("/", identifyUser, getCart);

export default cartRouter;
