import { Router } from "express";
import { identifyUser } from "../middlewares/auth.middleware.js";
import {
  getWishlist,
  toggleWishlistItem,
  removeWishlistItem,
  moveWishlistItemToCart,
} from "../controllers/wishlist.controller.js";
import {
  toggleWishlistValidator,
  wishlistItemIdValidator,
} from "../validators/wishlist.validator.js";

const wishlistRouter = Router();

wishlistRouter.use(identifyUser);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
wishlistRouter.get("/", getWishlist);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
wishlistRouter.post(
  "/toggle/:productId",
  toggleWishlistValidator,
  toggleWishlistItem,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
wishlistRouter.delete(
  "/item/:itemId",
  wishlistItemIdValidator,
  removeWishlistItem,
);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
wishlistRouter.post(
  "/item/:itemId/move-to-cart",
  wishlistItemIdValidator,
  moveWishlistItemToCart,
);

export default wishlistRouter;
