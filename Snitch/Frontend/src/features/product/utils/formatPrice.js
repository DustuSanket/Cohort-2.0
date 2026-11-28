const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  JPY: "ja-JP",
  GBP: "en-GB",
};

/**
 * Formats a numeric price using the product's currency code.
 */
export function formatPrice(amount, currency = "INR") {
  const num = Number(amount);
  if (Number.isNaN(num)) return "—";
  const locale = CURRENCY_LOCALES[currency] || "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(num);
  } catch {
    return `${currency} ${num}`;
  }
}

/**
 * Extracts a list of products whether the API returns an array directly
 * or wraps it inside { products } / { data } / { inventory }.
 */
export function extractProductList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.inventory)) return payload.inventory;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

/**
 * Extracts a single product object whether the API returns it directly
 * or wraps it inside { product } / { data }.
 */
export function extractProductItem(payload) {
  if (!payload) return null;
  if (payload?.product && typeof payload.product === "object") {
    return payload.product;
  }
  if (payload?.data && typeof payload.data === "object" && !Array.isArray(payload.data)) {
    return payload.data;
  }
  return payload?._id || payload?.title || payload?.slug ? payload : null;
}

/**
 * Resolves a human-readable category label from either a populated object or string ID.
 */
export function getCategoryLabel(category) {
  if (!category) return "Uncategorized";
  if (typeof category === "string") return category;
  return category.name || category.title || "Uncategorized";
}
