import mongoose from "mongoose";
import addressModel from "../models/address.model.js";
import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";
import orderModel from "../models/order.model.js";
import paymentModel from "../models/payment.model.js";
import { createOrder as createGatewayOrder } from "../services/payment.service.js";

/**
 * @desc Create an order from selected items or the user's cart and start payment or place a COD order.
 * @route   POST /api/orders/checkout
 * @body    { addressId, paymentMethod: "razorpay" | "cashfree" | "cod", notes?, items?: [{ productId, variantId, quantity }] }
 * @access  Private
 */
export async function checkoutOrder(req, res) {
  const { addressId, paymentMethod, notes, items: directItems } = req.body;

  try {
    const address = await addressModel.findOne({
      _id: addressId,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Shipping address not found",
      });
    }

    const isDirectBuy = Array.isArray(directItems) && directItems.length > 0;
    let sourceItems = [];
    let cart = null;

    if (isDirectBuy) {
      sourceItems = directItems.map((i) => ({
        product: i.productId || i.product,
        variant: i.variantId || i.variant,
        quantity: Math.max(1, Number(i.quantity) || 1),
      }));
    } else {
      cart = await cartModel.findOne({ user: req.user._id });
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Your cart is empty",
        });
      }
      sourceItems = cart.items;
    }

    const orderItems = [];
    let totalBasePrice = 0;
    let payableItemsTotal = 0;
    const stockReservations = [];

    for (const item of sourceItems) {
      const product = await productModel.findOne({
        _id: item.product,
        status: "listed",
        "variants._id": item.variant,
      });

      if (!product) {
        return res.status(400).json({
          success: false,
          message:
            "One or more items are no longer available. Please review and try again.",
        });
      }

      const variant = product.variants.id(item.variant);
      const availableStock = Math.max(
        0,
        (variant.stock?.inStock ?? 0) - (variant.stock?.reserved ?? 0),
      );

      if (item.quantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Only ${availableStock} units left for "${product.title}" (${variant.size?.label || variant.sku})`,
        });
      }

      const unitBase = variant.price.basePrice;
      const unitDiscounted = variant.price.discountedPrice;
      const itemSubtotal = unitDiscounted * item.quantity;

      totalBasePrice += unitBase * item.quantity;
      payableItemsTotal += itemSubtotal;

      const displayImage =
        variant.images?.[0]?.url || product.images?.[0]?.url || "";

      orderItems.push({
        product: product._id,
        seller: product.seller,
        variant: variant._id,
        title: product.title,
        slug: product.slug,
        sku: variant.sku,
        image: displayImage,
        size: variant.size,
        color: variant.color,
        quantity: item.quantity,
        unitPrice: {
          basePrice: unitBase,
          discountedPrice: unitDiscounted,
          currency: variant.price.currency || "INR",
        },
        itemSubtotal,
        itemStatus: paymentMethod === "cod" ? "confirmed" : "pending",
      });

      stockReservations.push({
        productId: product._id,
        variantId: variant._id,
        quantity: item.quantity,
      });
    }

    const totalDiscount = Math.max(0, totalBasePrice - payableItemsTotal);
    const shippingFee = payableItemsTotal >= 499 ? 0 : 49;
    const payableAmount = payableItemsTotal + shippingFee;

    for (const resv of stockReservations) {
      const filter = {
        _id: new mongoose.Types.ObjectId(resv.productId),
        "variants._id": new mongoose.Types.ObjectId(resv.variantId),
      };

      if (paymentMethod === "cod") {
        await productModel.updateOne(filter, {
          $inc: { "variants.$.stock.inStock": -resv.quantity },
        });
      } else {
        await productModel.updateOne(filter, {
          $inc: { "variants.$.stock.reserved": resv.quantity },
        });
      }
    }

    const order = await orderModel.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        alternatePhone: address.alternatePhone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        landmark: address.landmark,
        city: address.city,
        district: address.district,
        state: address.state,
        pincode: address.pincode,
        country: address.country,
        addressType: address.addressType,
      },
      pricing: {
        totalBasePrice,
        totalDiscount,
        shippingFee,
        taxAmount: 0,
        payableAmount,
        currency: "INR",
      },
      paymentInfo: {
        method: paymentMethod,
        status: "pending",
      },
      orderStatus: paymentMethod === "cod" ? "placed" : "awaiting_payment",
      isDirectBuy,
      stockReserved: paymentMethod !== "cod",
      stockReservationExpiresAt:
        paymentMethod !== "cod" ? new Date(Date.now() + 10 * 60 * 1000) : null,
      notes,
    });

    if (paymentMethod === "cod") {
      const codPayment = await paymentModel.create({
        order: order._id,
        user: req.user._id,
        provider: "cod",
        amount: payableAmount,
        currency: "INR",
        gatewayOrderId: `COD-${order.orderNumber}`,
        paymentMethodDetails: { channel: "cod" },
        status: "created",
      });

      order.paymentInfo.latestPayment = codPayment._id;
      await order.save();

      if (!isDirectBuy && cart) {
        cart.items = [];
        await cart.save();
      }

      return res.status(201).json({
        success: true,
        message: "Order placed successfully via Cash on Delivery",
        order,
        payment: {
          provider: "cod",
          amount: payableAmount,
          currency: "INR",
        },
      });
    }

    const gatewaySession = await createGatewayOrder({
      order,
      user: req.user,
      provider: paymentMethod,
    });

    const paymentDoc = await paymentModel.create({
      order: order._id,
      user: req.user._id,
      provider: gatewaySession.provider,
      amount: gatewaySession.amount,
      currency: gatewaySession.currency,
      gatewayOrderId: gatewaySession.gatewayOrderId,
      paymentSessionId: gatewaySession.paymentSessionId,
      status: "created",
      rawGatewayResponse: gatewaySession.rawGatewayResponse,
    });

    order.paymentInfo.latestPayment = paymentDoc._id;
    await order.save();

    return res.status(201).json({
      success: true,
      message: "Order initiated. Complete payment to confirm.",
      order,
      payment: gatewaySession.clientPayload,
    });
  } catch (err) {
    console.error("Checkout Order Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to process checkout",
    });
  }
}

/**
 * @desc Fetch the authenticated user's orders with pagination and an optional status filter.
 * @route   GET /api/orders
 * @access  Private
 */
export async function getUserOrders(req, res) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.status) {
      filter.orderStatus = req.query.status;
    }

    const [orders, totalOrders] = await Promise.all([
      orderModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate(
          "paymentInfo.latestPayment",
          "provider status gatewayOrderId paidAt",
        ),
      orderModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      orders,
      pagination: {
        page,
        limit,
        totalOrders,
        totalPages: Math.ceil(totalOrders / limit),
      },
    });
  } catch (err) {
    console.error("Get User Orders Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
}

/**
 * @desc Fetch one order belonging to the authenticated user.
 * @route   GET /api/orders/:orderId
 * @access  Private
 */
export async function getOrderDetails(req, res) {
  const { orderId } = req.params;

  try {
    const order = await orderModel
      .findOne({ _id: orderId, user: req.user._id })
      .populate("paymentInfo.latestPayment");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      order,
    });
  } catch (err) {
    console.error("Get Order Details Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details",
    });
  }
}

/**
 * @desc Cancel an eligible order owned by the authenticated user and restore its stock.
 * @route   PATCH /api/orders/:orderId/cancel
 * @access  Private
 */
export async function cancelOrder(req, res) {
  const { orderId } = req.params;
  const { reason } = req.body;

  try {
    const order = await orderModel.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      ["shipped", "delivered", "cancelled", "returned"].includes(
        order.orderStatus,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an order that is already ${order.orderStatus}`,
      });
    }

    for (const item of order.items) {
      if (item.itemStatus === "cancelled") continue;

      const filter = {
        _id: new mongoose.Types.ObjectId(item.product),
        "variants._id": new mongoose.Types.ObjectId(item.variant),
      };

      if (order.stockReserved) {
        await productModel.updateOne(filter, {
          $inc: { "variants.$.stock.reserved": -item.quantity },
        });
      } else {
        await productModel.updateOne(filter, {
          $inc: { "variants.$.stock.inStock": item.quantity },
        });
      }

      item.itemStatus = "cancelled";
    }

    order.stockReserved = false;
    order.orderStatus = "cancelled";
    order.cancellation = {
      reason: reason || "Cancelled by customer",
      cancelledBy: "user",
      cancelledAt: new Date(),
    };

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (err) {
    console.error("Cancel Order Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
    });
  }
}

/**
 * @desc Fetch orders containing items assigned to the authenticated seller.
 * @route   GET /api/orders/seller/list
 * @access  Private (Seller)
 */
export async function getSellerOrders(req, res) {
  try {
    const orders = await orderModel
      .find({
        "items.seller": req.user._id,
        orderStatus: { $ne: "awaiting_payment" },
      })
      .sort({ createdAt: -1 });

    const sellerOrders = orders.map((order) => {
      const obj = order.toObject();
      obj.items = obj.items.filter(
        (item) => item.seller.toString() === req.user._id.toString(),
      );
      return obj;
    });

    return res.status(200).json({
      success: true,
      message: "Seller orders fetched successfully",
      orders: sellerOrders,
    });
  } catch (err) {
    console.error("Get Seller Orders Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller orders",
    });
  }
}

/**
 * @desc Update fulfillment and tracking details for an item owned by the authenticated seller.
 * @route   PATCH /api/orders/seller/:orderId/items/:itemId/status
 * @access  Private (Seller)
 */
export async function updateOrderItemStatus(req, res) {
  const { orderId, itemId } = req.params;
  const { status, courier, trackingId, trackingUrl } = req.body;

  try {
    const order = await orderModel.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const item = order.items.id(itemId);
    if (!item || item.seller.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: "Order item not found for this seller",
      });
    }

    const previousStatus = item.itemStatus;
    item.itemStatus = status;

    // Restore stock if seller cancels a non-cancelled item
    if (status === "cancelled" && previousStatus !== "cancelled") {
      await productModel.updateOne(
        {
          _id: new mongoose.Types.ObjectId(item.product),
          "variants._id": new mongoose.Types.ObjectId(item.variant),
        },
        { $inc: { "variants.$.stock.inStock": item.quantity } },
      );
    }

    if (courier) item.tracking.courier = courier;
    if (trackingId) item.tracking.trackingId = trackingId;
    if (trackingUrl) item.tracking.trackingUrl = trackingUrl;
    if (status === "shipped") item.tracking.shippedAt = new Date();
    if (status === "delivered") {
      item.tracking.deliveredAt = new Date();
      if (order.paymentInfo.method === "cod") {
        order.paymentInfo.status = "paid";
        order.paymentInfo.paidAt = new Date();
        await paymentModel.findByIdAndUpdate(order.paymentInfo.latestPayment, {
          status: "captured",
          verifiedVia: "cod_delivery",
          paidAt: new Date(),
        });
      }
    }

    const allDelivered = order.items.every((i) => i.itemStatus === "delivered");
    const anyShipped = order.items.some((i) =>
      ["shipped", "delivered"].includes(i.itemStatus),
    );
    const allCancelled = order.items.every((i) => i.itemStatus === "cancelled");

    if (allCancelled) {
      order.orderStatus = "cancelled";
    } else if (allDelivered) {
      order.orderStatus = "delivered";
    } else if (anyShipped) {
      order.orderStatus = "shipped";
    } else {
      order.orderStatus = "processing";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order item status updated",
      order,
    });
  } catch (err) {
    console.error("Update Order Item Status Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update order item status",
    });
  }
}

/**
 * Release reserved stock and remove unpaid orders whose payment reservation has expired.
 * Invoked periodically by the server; this is not an HTTP endpoint.
 */
export async function cleanupExpiredPendingOrders() {
  try {
    const expiredOrders = await orderModel.find({
      orderStatus: "awaiting_payment",
      "paymentInfo.status": { $ne: "paid" },
      stockReservationExpiresAt: { $lte: new Date() },
    });

    for (const order of expiredOrders) {
      if (order.stockReserved) {
        for (const item of order.items) {
          await productModel.updateOne(
            {
              _id: new mongoose.Types.ObjectId(item.product),
              "variants._id": new mongoose.Types.ObjectId(item.variant),
              "variants.stock.reserved": { $gte: item.quantity },
            },
            { $inc: { "variants.$.stock.reserved": -item.quantity } },
          );
        }
      }

      await paymentModel.deleteMany({
        order: order._id,
        status: { $ne: "captured" },
      });

      await orderModel.deleteOne({ _id: order._id });
    }
  } catch (err) {
    console.error("Expired Pending Order Cleanup Error:", err);
  }
}
