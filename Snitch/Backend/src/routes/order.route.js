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
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
orderRouter.post("/checkout", identifyUser, checkoutValidator, checkoutOrder);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
orderRouter.get("/", identifyUser, getUserOrders);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
orderRouter.get("/:orderId", identifyUser, orderIdValidator, getOrderDetails);

/**
 * @route   GET /api/route
 * @desc    Description of the route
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
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
orderRouter.get("/seller/list", identifySeller, getSellerOrders);

/**
 * @route   GET /api/route
 * @desc    Description of the route
 * @access  Private
 */
orderRouter.patch(
  "/seller/:orderId/items/:itemId/status",
  identifySeller,
  updateOrderItemStatusValidator,
  updateOrderItemStatus,
);

export default orderRouter;
