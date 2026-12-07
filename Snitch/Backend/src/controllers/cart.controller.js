import productModel from "./../models/product.model.js";
import cartModel from "../models/cart.model.js";
import mongoose from "mongoose";

/**
 * Populate cart items with current product and variant data, prices, and totals.
 * Creates and returns an empty cart when the user does not have one yet.
 */
async function buildHydratedCart(userId) {
  const result = await cartModel.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $unwind: {
        path: "$items",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "products",
        let: {
          prodId: "$items.product",
          varId: "$items.variant",
        },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$_id", "$$prodId"] },
            },
          },
          {
            $project: {
              title: 1,
              slug: 1,
              status: 1,
              images: 1,

              matchedVariant: {
                $first: {
                  $filter: {
                    input: "$variants",
                    as: "v",
                    cond: { $eq: ["$$v._id", "$$varId"] },
                  },
                },
              },
            },
          },
        ],
        as: "productDoc",
      },
    },
    {
      $unwind: {
        path: "$productDoc",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $addFields: {
        matchedVariant: "$productDoc.matchedVariant",
        isUnavailable: {
          $or: [
            { $eq: ["$productDoc", null] },
            { $ne: ["$productDoc.status", "listed"] },
            { $eq: ["$productDoc.matchedVariant", null] },
          ],
        },
      },
    },
    {
      $addFields: {
        liveUnitPrice: {
          $ifNull: [
            "$matchedVariant.price.discountedPrice",
            "$items.price.discountedPrice",
          ],
        },
        liveBasePrice: {
          $ifNull: [
            "$matchedVariant.price.basePrice",
            "$items.price.basePrice",
          ],
        },
        currency: {
          $ifNull: ["$matchedVariant.price.currency", "$items.price.currency"],
        },
      },
    },
    {
      $addFields: {
        itemSubtotal: {
          $cond: [
            "$isUnavailable",
            0,
            { $multiply: ["$items.quantity", "$liveUnitPrice"] },
          ],
        },
        itemBaseSubtotal: {
          $cond: [
            "$isUnavailable",
            0,
            { $multiply: ["$items.quantity", "$liveBasePrice"] },
          ],
        },
        isPriceChanged: {
          $and: [
            { $not: ["$isUnavailable"] },
            {
              $ne: ["$items.price.discountedPrice", "$liveUnitPrice"],
            },
          ],
        },
      },
    },
    {
      $group: {
        _id: "$_id",
        user: { $first: "$user" },
        totalBasePrice: { $sum: "$itemBaseSubtotal" },
        totalPrice: { $sum: "$itemSubtotal" },
        currency: { $first: "$currency" },
        totalItems: {
          $sum: {
            $cond: [
              { $or: [{ $eq: ["$items", null] }, "$isUnavailable"] },
              0,
              "$items.quantity",
            ],
          },
        },
        items: {
          $push: {
            $cond: [
              { $eq: ["$items", null] },
              "$$REMOVE",
              {
                _id: "$items._id",
                quantity: "$items.quantity",
                snapshotPrice: "$items.price",
                livePrice: {
                  basePrice: "$liveBasePrice",
                  discountedPrice: "$liveUnitPrice",
                  currency: "$currency",
                },
                itemSubtotal: "$itemSubtotal",
                isPriceChanged: "$isPriceChanged",
                unavailable: "$isUnavailable",
                product: {
                  _id: "$productDoc._id",
                  title: "$productDoc.title",
                  slug: "$productDoc.slug",
                  status: "$productDoc.status",
                  images: "$productDoc.images",
                },
                variant: "$matchedVariant",
              },
            ],
          },
        },
      },
    },
    {
      $addFields: {
        totalSavings: { $subtract: ["$totalBasePrice", "$totalPrice"] },
        currency: { $ifNull: ["$currency", "INR"] },
      },
    },
  ]);

  if (result.length > 0) return result[0];

  const newCart = await cartModel.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { upsert: true, new: true },
  );

  return {
    _id: newCart._id,
    user: newCart.user,
    items: [],
    totalBasePrice: 0,
    totalPrice: 0,
    totalSavings: 0,
    totalItems: 0,
    currency: "INR",
  };
}

/**
 * @desc Add a listed product variant to the authenticated user's cart.
 * @route POST /api/cart/add/:slug/:variantId
 * @access Private
 */
export async function addToCart(req, res) {
  const { slug, variantId } = req.params;
  const quantity = Number(req.body.quantity) || 1;
  try {
    const product = await productModel.findOne({
      slug: slug.toLowerCase(),
      status: "listed",
      "variants._id": variantId,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product or variant not found",
        success: false,
      });
    }

    const variant = product.variants.id(variantId);
    const availableStock = variant.stock?.inStock ?? 0;

    if (availableStock <= 0) {
      return res.status(400).json({
        message: "This variant is currently out of stock",
        success: false,
      });
    }

    const cart = await cartModel.findOneAndUpdate(
      { user: req.user._id },
      { $setOnInsert: { user: req.user._id, items: [] } },
      { upsert: true, new: true },
    );

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === product._id.toString() &&
        item.variant?.toString() === variantId,
    );

    if (existingItem) {
      if (existingItem.quantity + quantity > availableStock) {
        return res.status(400).json({
          message: `Only ${availableStock} is left in stock, and you already have ${existingItem.quantity} quantity in your cart.`,
          success: false,
        });
      }
      existingItem.quantity += quantity;
      existingItem.price = {
        basePrice: variant.price.basePrice,
        discountedPrice: variant.price.discountedPrice,
        currency: variant.price.currency,
      };

      await cart.save();

      const hydratedCart = await buildHydratedCart(req.user._id);

      return res.status(200).json({
        message: "Cart updated successfully",
        success: true,
        cart: hydratedCart,
      });
    }

    if (quantity > availableStock) {
      return res.status(400).json({
        message: `Only ${availableStock} items left in stock`,
        success: false,
      });
    }

    cart.items.push({
      product: product._id,
      variant: variantId,
      quantity,
      price: {
        basePrice: variant.price.basePrice,
        discountedPrice: variant.price.discountedPrice,
        currency: variant.price.currency,
      },
    });

    await cart.save();
    const hydratedCart = await buildHydratedCart(req.user._id);

    return res.status(201).json({
      message: "Product added to cart successfully",
      success: true,
      cart: hydratedCart,
    });
  } catch (err) {
    console.error("Add To Cart Error:", err);
    return res.status(500).json({
      message: "Failed to add product to cart",
      success: false,
    });
  }
}

/**
 * @desc Fetch the authenticated user's cart with current product and price data.
 * @route GET /api/cart
 * @access Private
 */
export async function getCart(req, res) {
  try {
    const cart = await buildHydratedCart(req.user._id);
    return res.status(200).json({
      message: "Cart fetched successfully",
      success: true,
      cart,
    });
  } catch (err) {
    console.error("Get Cart Error:", err);
    return res.status(500).json({
      message: "Failed to fetch cart",
      success: false,
    });
  }
}

/**
 * @desc Change a cart item's quantity while checking current product availability.
 * @route PATCH /api/cart/update/:itemId
 * @access Private
 */
export async function updateCartItemQuantity(req, res) {
  const { itemId } = req.params;
  const { action, quantity } = req.body;

  try {
    const cart = await cartModel.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const cartItem = cart.items.id(itemId);
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    let nextQuantity = cartItem.quantity;
    if (action === "increment") {
      nextQuantity += 1;
    } else if (action === "decrement") {
      nextQuantity -= 1;
    } else if (quantity !== undefined) {
      nextQuantity = Number(quantity);
    } else {
      return res.status(400).json({
        success: false,
        message:
          "Provide a valid action ('increment' | 'decrement') or quantity",
      });
    }

    if (nextQuantity <= 0) {
      cartItem.deleteOne();

      await cart.save();
      const hydratedCart = await buildHydratedCart(req.user._id);

      return res.status(200).json({
        success: true,
        message: "Item removed from cart",
        cart: hydratedCart,
      });
    }

    const product = await productModel.findOne({
      _id: cartItem.product,
      status: "listed",
      "variants._id": cartItem.variant,
    });

    if (!product) {
      return res.status(400).json({
        success: false,
        message: "This product or variant is no longer available",
      });
    }

    const variant = product.variants.id(cartItem.variant);

    const availableStock = Math.max(
      0,
      (variant.stock?.inStock ?? 0) - (variant.stock?.reserved ?? 0),
    );

    if (nextQuantity > availableStock) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableStock} units available in stock`,
      });
    }

    cartItem.quantity = nextQuantity;
    cartItem.price = {
      basePrice: variant.price.basePrice,
      discountedPrice: variant.price.discountedPrice,
      currency: variant.price.currency,
    };

    await cart.save();
    const hydratedCart = await buildHydratedCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      cart: hydratedCart,
    });
  } catch (err) {
    console.error("Update Cart Quantity Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update cart quantity",
    });
  }
}

/**
 * @desc Remove an item from the authenticated user's cart.
 * @route DELETE /api/cart/remove/:itemId
 * @access Private
 */
export async function removeFromCart(req, res) {
  const { itemId } = req.params;
  try {
    const updatedCart = await cartModel.findOneAndUpdate(
      {
        user: req.user._id,
        "items._id": itemId,
      },
      {
        $pull: {
          items: { _id: itemId },
        },
      },
      { new: true },
    );

    if (!updatedCart) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }
    const hydratedCart = await buildHydratedCart(req.user._id);
    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart: hydratedCart,
    });
  } catch (err) {
    console.error("Remove From Cart Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to remove item from cart",
    });
  }
}
