import { Router } from "express";
import {
  identifyUser,
  identifySeller,
} from "../middlewares/auth.middleware.js";
import {
  checkoutOrder,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
  getSellerOrders,
  updateOrderItemStatus,
} from "../controllers/order.controller.js";
import {
  checkoutValidator,
  orderIdValidator,
  cancelOrderValidator,
  updateOrderItemStatusValidator,
} from "../validators/order.validator.js";

const orderRouter = Router();

// --- Buyer Routes ---

/**
 * @route   POST /api/orders/checkout
 * @desc    Create an order from selected items or the user's cart.
 * @access  Private
 */
orderRouter.post("/checkout", identifyUser, checkoutValidator, checkoutOrder);

/**
 * @route   GET /api/orders
 * @desc    Fetch the authenticated user's orders.
 * @access  Private
 */
orderRouter.get("/", identifyUser, getUserOrders);

/**
 * @route   GET /api/orders/:orderId
 * @desc    Fetch details for an order owned by the authenticated user.
 * @access  Private
 */
orderRouter.get("/:orderId", identifyUser, orderIdValidator, getOrderDetails);

/**
 * @route   PATCH /api/orders/:orderId/cancel
 * @desc    Cancel an eligible order owned by the authenticated user.
 * @access  Private
 */
orderRouter.patch(
  "/:orderId/cancel",
  identifyUser,
  cancelOrderValidator,
  cancelOrder,
);

// --- Seller Fulfillment Routes ---

/**
 * @route   GET /api/orders/seller/list
 * @desc    Fetch orders containing items assigned to the authenticated seller.
 * @access  Private (Seller)
 */
orderRouter.get("/seller/list", identifySeller, getSellerOrders);

/**
 * @route   PATCH /api/orders/seller/:orderId/items/:itemId/status
 * @desc    Update fulfillment status and tracking for a seller-owned order item.
 * @access  Private (Seller)
 */
orderRouter.patch(
  "/seller/:orderId/items/:itemId/status",
  identifySeller,
  updateOrderItemStatusValidator,
  updateOrderItemStatus,
);

export default orderRouter;
