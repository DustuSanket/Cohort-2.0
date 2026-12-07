import mongoose from "mongoose";
import reviewModel from "../models/review.model.js";
import productModel from "../models/product.model.js";
import orderModel from "../models/order.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";

/**
 * @desc Fetch published reviews for a product with sorting, filtering, and rating totals.
 * @route   GET /api/reviews/product/:productId
 * @access  Public
 */
export async function getProductReviews(req, res) {
  const { productId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const ratingFilter = req.query.rating ? Number(req.query.rating) : null;
  const sortOption = req.query.sort || "newest";

  try {
    const matchQuery = {
      product: new mongoose.Types.ObjectId(productId),
      status: "published",
    };

    if (ratingFilter) {
      matchQuery.rating = ratingFilter;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      highest: { rating: -1, createdAt: -1 },
      lowest: { rating: 1, createdAt: -1 },
      helpful: { helpfulCount: -1, createdAt: -1 },
    };

    const [reviews, totalReviews, distributionAgg] = await Promise.all([
      reviewModel.aggregate([
        { $match: matchQuery },
        {
          $addFields: {
            helpfulCount: { $size: { $ifNull: ["$helpfulVotes", []] } },
          },
        },
        { $sort: sortMap[sortOption] || { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            pipeline: [{ $project: { fullName: 1, avatar: 1 } }],
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      ]),
      reviewModel.countDocuments(matchQuery),
      reviewModel.aggregate([
        {
          $match: {
            product: new mongoose.Types.ObjectId(productId),
            status: "published",
          },
        },
        {
          $group: {
            _id: "$rating",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const row of distributionAgg) {
      ratingBreakdown[row._id] = row.count;
    }

    return res.status(200).json({
      success: true,
      message: "Product reviews fetched successfully",
      reviews,
      ratingBreakdown,
      pagination: {
        page,
        limit,
        totalReviews,
        totalPages: Math.ceil(totalReviews / limit),
      },
    });
  } catch (err) {
    console.error("Get Product Reviews Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product reviews",
    });
  }
}

/**
 * @desc Create or update the authenticated user's review for a product.
 * @route   POST /api/reviews/product/:productId
 * @access  Private
 */
export async function createOrUpdateReview(req, res) {
  const { productId } = req.params;
  const { rating, title, comment, variantId } = req.body;

  try {
    const product = await productModel.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const deliveredOrder = await orderModel.findOne({
      user: req.user._id,
      items: {
        $elemMatch: {
          product: productId,
          itemStatus: "delivered",
        },
      },
    });

    let uploadedImages = [];
    if (Array.isArray(req.files) && req.files.length > 0) {
      uploadedImages = await Promise.all(
        req.files.map((file) =>
          uploadFile({
            buffer: file.buffer,
            fileName: file.originalname,
            folder: "/Snitch/Reviews",
          }),
        ),
      );
    }

    let review = await reviewModel.findOne({
      product: productId,
      user: req.user._id,
    });

    if (review) {
      review.rating = rating;
      if (title !== undefined) review.title = title;
      review.comment = comment;
      if (variantId) review.variant = variantId;
      if (deliveredOrder) {
        review.order = deliveredOrder._id;
        review.isVerifiedPurchase = true;
      }
      if (uploadedImages.length > 0) {
        if (review.images?.length > 0) {
          await Promise.allSettled(
            review.images.map((img) => deleteFile(img.fileId)),
          );
        }
        review.images = uploadedImages;
      }

      await review.save();

      return res.status(200).json({
        success: true,
        message: "Review updated successfully",
        review,
      });
    }

    review = await reviewModel.create({
      product: productId,
      user: req.user._id,
      order: deliveredOrder?._id || null,
      variant: variantId || null,
      rating,
      title,
      comment,
      images: uploadedImages,
      isVerifiedPurchase: Boolean(deliveredOrder),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (err) {
    console.error("Create/Update Review Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
}

/**
 * @desc Add or remove the authenticated user's helpful vote on a review.
 * @route   PATCH /api/reviews/:reviewId/helpful
 * @access  Private
 */
export async function toggleHelpfulVote(req, res) {
  const { reviewId } = req.params;

  try {
    const review = await reviewModel.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const userIdStr = req.user._id.toString();
    const alreadyVoted = review.helpfulVotes.some(
      (id) => id.toString() === userIdStr,
    );

    if (alreadyVoted) {
      review.helpfulVotes = review.helpfulVotes.filter(
        (id) => id.toString() !== userIdStr,
      );
    } else {
      review.helpfulVotes.push(req.user._id);
    }

    await review.save();

    return res.status(200).json({
      success: true,
      message: alreadyVoted ? "Helpful vote removed" : "Marked as helpful",
      helpfulCount: review.helpfulVotes.length,
      voted: !alreadyVoted,
    });
  } catch (err) {
    console.error("Toggle Helpful Vote Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update helpful vote",
    });
  }
}

/**
 * @desc Delete a review owned by the authenticated user and its uploaded images.
 * @route   DELETE /api/reviews/:reviewId
 * @access  Private
 */
export async function deleteReview(req, res) {
  const { reviewId } = req.params;

  try {
    const review = await reviewModel.findOneAndDelete({
      _id: reviewId,
      user: req.user._id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    if (review.images?.length > 0) {
      await Promise.allSettled(
        review.images.map((img) => deleteFile(img.fileId)),
      );
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (err) {
    console.error("Delete Review Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
}
