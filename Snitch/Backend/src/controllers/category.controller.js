import categoryModel from "../models/category.model.js";
import productModel from "../models/product.model.js";
import slugify from "slugify";

/**
 * @desc Create a category for the authenticated seller, or return an existing matching category.
 * @route POST /api/category/new
 * @access Private (Seller)
 */
export async function createNewCategory(req, res) {
  const { title, parentCategory } = req.body;
  const seller = req.user;

  try {
    const slug = slugify(title, { lower: true, strict: true });
    const alreadyExists = await categoryModel.findOne({ slug });

    if (alreadyExists) {
      return res.status(200).json({
        success: true,
        message: "Category already exists in catalog",
        category: alreadyExists,
        isExisting: true,
      });
    }

    const category = await categoryModel.create({
      title,
      slug,
      parentCategory: parentCategory || null,
      createdBy: seller,
    });

    return res.status(201).json({
      message: "Category created successfully",
      success: true,
      category,
      isExisting: false,
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    return res.status(500).json({
      message: "Failed to create category",
      success: false,
    });
  }
}

/**
 * @desc Transfer the authenticated seller's products from one category to another.
 * @route PATCH /api/category/transfer-products
 * @access Private (Seller)
 */
export async function transferCategoryProducts(req, res) {
  const { fromCategory, toCategory } = req.body;
  const seller = req.user;

  try {
    if (fromCategory === toCategory) {
      return res.status(400).json({
        success: false,
        message: "Source and destination categories cannot be the same",
      });
    }

    const [fromExists, toExists] = await Promise.all([
      categoryModel.exists({ _id: fromCategory }),
      categoryModel.exists({ _id: toCategory }),
    ]);

    if (!fromExists || !toExists) {
      return res.status(404).json({
        success: false,
        message: "One or both categories were not found",
      });
    }

    const result = await productModel.updateMany(
      { category: fromCategory, seller: seller._id },
      { $set: { category: toCategory } },
    );

    if (result.matchedCount === 0) {
      return res.status(200).json({
        success: false,
        message: "No products available to transfer",
        modifiedCount: 0,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Transferred ${result.modifiedCount} product(s) successfully`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Transfer Category Products Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to transfer products",
    });
  }
}

/**
 * @desc Fetch categories created by the authenticated seller.
 * @route GET /api/category/my-categories
 * @access Private (Seller)
 */
export async function getSellerCategories(req, res) {
  const seller = req.user;
  try {
    const categories = await categoryModel.find({ createdBy: seller._id });
    if (!categories) {
      return res.status(404).json({
        message: "No Categories created by you",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Categories fetched successfully",
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Category Fetch failed Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
}

/**
 * @desc Fetch all categories sorted by title.
 * @route GET /api/category
 * @access Public
 */
export async function getAllCategories(req, res) {
  try {
    const categories = await categoryModel.find().sort({ title: 1 }).lean();
    return res.status(200).json({
      message: "All categories fetched successfully",
      success: true,
      categories,
    });
  } catch (err) {
    console.error("Category Fetch failed Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all categories",
    });
  }
}
