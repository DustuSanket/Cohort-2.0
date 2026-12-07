import mongoose from "mongoose";
import wishlistModel from "../models/wishlist.model.js";
import productModel from "../models/product.model.js";
import cartModel from "../models/cart.model.js";

/**
 * Hydrate saved wishlist entries with current product and variant information.
 * Creates and returns an empty wishlist when the user does not have one yet.
 */
async function buildHydratedWishlist(userId) {
  const result = await wishlistModel.aggregate([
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
              ratings: 1,
              defaultVariant: { $first: "$variants" },
              matchedVariant: {
                $cond: [
                  { $eq: ["$$varId", null] },
                  { $first: "$variants" },
                  {
                    $first: {
                      $filter: {
                        input: "$variants",
                        as: "v",
                        cond: { $eq: ["$$v._id", "$$varId"] },
                      },
                    },
                  },
                ],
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
        resolvedVariant: {
          $ifNull: ["$productDoc.matchedVariant", "$productDoc.defaultVariant"],
        },
        isUnavailable: {
          $or: [
            { $eq: ["$productDoc", null] },
            { $ne: ["$productDoc.status", "listed"] },
          ],
        },
      },
    },
    {
      $group: {
        _id: "$_id",
        user: { $first: "$user" },
        totalItems: {
          $sum: {
            $cond: [{ $eq: ["$items", null] }, 0, 1],
          },
        },
        items: {
          $push: {
            $cond: [
              { $eq: ["$items", null] },
              "$$REMOVE",
              {
                _id: "$items._id",
                addedAt: "$items.addedAt",
                unavailable: "$isUnavailable",
                product: {
                  _id: "$productDoc._id",
                  title: "$productDoc.title",
                  slug: "$productDoc.slug",
                  status: "$productDoc.status",
                  images: "$productDoc.images",
                  ratings: "$productDoc.ratings",
                },
                variant: "$resolvedVariant",
              },
            ],
          },
        },
      },
    },
  ]);

  if (result.length > 0) return result[0];

  const newWishlist = await wishlistModel.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { upsert: true, new: true },
  );

  return {
    _id: newWishlist._id,
    user: newWishlist.user,
    totalItems: 0,
    items: [],
  };
}

/**
 * @desc Fetch the authenticated user's wishlist with current product details.
 * @route   GET /api/wishlist
 * @access  Private
 */
export async function getWishlist(req, res) {
  try {
    const wishlist = await buildHydratedWishlist(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      wishlist,
    });
  } catch (err) {
    console.error("Get Wishlist Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist",
    });
  }
}

/**
 * @desc Add a product/variant to the wishlist or remove it if already present.
 * @route   POST /api/wishlist/toggle/:productId
 * @access  Private
 */
export async function toggleWishlistItem(req, res) {
  const { productId } = req.params;
  const variantId = req.body?.variantId || null;

  try {
    const product = await productModel.findOne({
      _id: productId,
      status: "listed",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (variantId && !product.variants.id(variantId)) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    const wishlist = await wishlistModel.findOneAndUpdate(
      { user: req.user._id },
      { $setOnInsert: { user: req.user._id, items: [] } },
      { upsert: true, new: true },
    );

    const existingIndex = wishlist.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        (item.variant ? item.variant.toString() : null) === variantId,
    );

    let action = "added";
    if (existingIndex > -1) {
      wishlist.items.splice(existingIndex, 1);
      action = "removed";
    } else {
      wishlist.items.unshift({
        product: productId,
        variant: variantId,
      });
    }

    await wishlist.save();
    const hydratedWishlist = await buildHydratedWishlist(req.user._id);

    return res.status(200).json({
      success: true,
      message:
        action === "added" ? "Added to wishlist" : "Removed from wishlist",
      action,
      wishlist: hydratedWishlist,
    });
  } catch (err) {
    console.error("Toggle Wishlist Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update wishlist",
    });
  }
}

/**
 * @desc Remove an item from the authenticated user's wishlist.
 * @route   DELETE /api/wishlist/item/:itemId
 * @access  Private
 */
export async function removeWishlistItem(req, res) {
  const { itemId } = req.params;

  try {
    const updated = await wishlistModel.findOneAndUpdate(
      { user: req.user._id, "items._id": itemId },
      { $pull: { items: { _id: itemId } } },
      { new: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found",
      });
    }

    const hydratedWishlist = await buildHydratedWishlist(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Item removed from wishlist",
      wishlist: hydratedWishlist,
    });
  } catch (err) {
    console.error("Remove Wishlist Item Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to remove item from wishlist",
    });
  }
}

/**
 * @desc Move a wishlist item into the authenticated user's cart.
 * @route   POST /api/wishlist/item/:itemId/move-to-cart
 * @access  Private
 */
export async function moveWishlistItemToCart(req, res) {
  const { itemId } = req.params;

  try {
    const wishlist = await wishlistModel.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    const wishItem = wishlist.items.id(itemId);
    if (!wishItem) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found",
      });
    }

    const product = await productModel.findOne({
      _id: wishItem.product,
      status: "listed",
    });

    if (!product || product.variants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Product is no longer available",
      });
    }

    const variant = wishItem.variant
      ? product.variants.id(wishItem.variant)
      : product.variants[0];

    if (!variant) {
      return res.status(400).json({
        success: false,
        message: "Selected variant is no longer available",
      });
    }

    const availableStock = Math.max(
      0,
      (variant.stock?.inStock ?? 0) - (variant.stock?.reserved ?? 0),
    );

    if (availableStock <= 0) {
      return res.status(400).json({
        success: false,
        message: "This variant is currently out of stock",
      });
    }

    const cart = await cartModel.findOneAndUpdate(
      { user: req.user._id },
      { $setOnInsert: { user: req.user._id, items: [] } },
      { upsert: true, new: true },
    );

    const existingCartItem = cart.items.find(
      (i) =>
        i.product.toString() === product._id.toString() &&
        i.variant?.toString() === variant._id.toString(),
    );

    if (existingCartItem) {
      if (existingCartItem.quantity + 1 > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Only ${availableStock} units available in stock`,
        });
      }
      existingCartItem.quantity += 1;
      existingCartItem.price = {
        basePrice: variant.price.basePrice,
        discountedPrice: variant.price.discountedPrice,
        currency: variant.price.currency,
      };
    } else {
      cart.items.push({
        product: product._id,
        variant: variant._id,
        quantity: 1,
        price: {
          basePrice: variant.price.basePrice,
          discountedPrice: variant.price.discountedPrice,
          currency: variant.price.currency,
        },
      });
    }

    await cart.save();

    wishItem.deleteOne();
    await wishlist.save();

    const hydratedWishlist = await buildHydratedWishlist(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Moved item to cart",
      wishlist: hydratedWishlist,
    });
  } catch (err) {
    console.error("Move Wishlist Item To Cart Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to move item to cart",
    });
  }
}
