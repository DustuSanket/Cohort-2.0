/**
 * Extracts a list of categories whether the API returns an array directly
 * or wraps it inside { categories } / { data }.
 */
export function extractCategoryList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.categories)) return payload.categories;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

/**
 * Checks whether a product belongs to a given category object.
 */
export function productMatchesCategory(product, category) {
  if (!product?.category || !category) return false;
  const prodCat = product.category;

  if (typeof prodCat === "string") {
    return (
      prodCat === category._id ||
      prodCat === category.slug ||
      prodCat.toLowerCase() === category.title?.toLowerCase()
    );
  }

  return (
    (category._id && prodCat._id === category._id) ||
    (category.slug && prodCat.slug === category.slug) ||
    (category.title &&
      (prodCat.title?.toLowerCase() === category.title.toLowerCase() ||
        prodCat.name?.toLowerCase() === category.title.toLowerCase()))
  );
}

/**
 * Counts how many products in `inventory` belong to `category`.
 */
export function countCategoryProducts(inventory, category) {
  if (!Array.isArray(inventory) || !category) return 0;
  return inventory.reduce(
    (acc, prod) => (productMatchesCategory(prod, category) ? acc + 1 : acc),
    0,
  );
}

/**
 * Sorts categories by A->Z (default), Products Max->Min, or Products Min->Max.
 */
export function sortCategories(categories, inventory, sortBy = "az") {
  const withCounts = categories.map((cat) => ({
    ...cat,
    productCount: countCategoryProducts(inventory, cat),
  }));

  if (sortBy === "max-min") {
    return withCounts.sort(
      (a, b) =>
        b.productCount - a.productCount ||
        (a.title || "").localeCompare(b.title || ""),
    );
  }

  if (sortBy === "min-max") {
    return withCounts.sort(
      (a, b) =>
        a.productCount - b.productCount ||
        (a.title || "").localeCompare(b.title || ""),
    );
  }

  return withCounts.sort((a, b) =>
    (a.title || "").localeCompare(b.title || ""),
  );
}
