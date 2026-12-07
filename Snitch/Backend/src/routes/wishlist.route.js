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
 * @route   GET /api/wishlist
 * @desc    Fetch the authenticated user's wishlist.
 * @access  Private
 */
wishlistRouter.get("/", getWishlist);

/**
 * @route   POST /api/wishlist/toggle/:productId
 * @desc    Add a product/variant to the wishlist or remove it if already present.
 * @access  Private
 */
wishlistRouter.post(
  "/toggle/:productId",
  toggleWishlistValidator,
  toggleWishlistItem,
);

/**
 * @route   DELETE /api/wishlist/item/:itemId
 * @desc    Remove an item from the authenticated user's wishlist.
 * @access  Private
 */
wishlistRouter.delete(
  "/item/:itemId",
  wishlistItemIdValidator,
  removeWishlistItem,
);

/**
 * @route   POST /api/wishlist/item/:itemId/move-to-cart
 * @desc    Move a wishlist item into the authenticated user's cart.
 * @access  Private
 */
wishlistRouter.post(
  "/item/:itemId/move-to-cart",
  wishlistItemIdValidator,
  moveWishlistItemToCart,
);

export default wishlistRouter;
