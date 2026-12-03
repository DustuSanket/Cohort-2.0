import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import SellerShell from "../components/SellerShell.jsx";
import RichDescription from "../components/RichDescription.jsx";
import {
  extractProductItem,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function formatSizeText(size) {
  const label = size?.label || "FREE";
  const inches = Number(size?.inches || 0);
  return inches > 0 ? `${label} (${inches})` : label;
}

/**
 * ProductPreview — Seller-only catalog view showing product status, total stock,
 * all variants breakdown, description, media, and quick actions to Edit Details,
 * Manage Variants, or open the Buyer Storefront page.
 */
const ProductPreview = () => {
  const { slug } = useParams();
  const { handleGetSellerProductDetails } = useProduct();
  const { selectedProduct, loading, error } = useSelector(
    (state) => state.product,
  );

  useEffect(() => {
    if (slug) {
      handleGetSellerProductDetails(slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const product = useMemo(
    () => extractProductItem(selectedProduct),
    [selectedProduct],
  );

  const variants = useMemo(() => product?.variants || [], [product]);

  const { sortedVariants, colorImageMap } = useMemo(() => {
    const colorOrder = [];
    const imgMap = new Map();
    const sizeRank = ["FREE", "XS", "S", "M", "L", "XL", "XXL"];

    variants.forEach((v) => {
      const key = `${(v.color?.name || "Standard").toLowerCase()}::${(v.color?.hex || "#000000").toLowerCase()}`;
      if (!colorOrder.includes(key)) colorOrder.push(key);
      if (!imgMap.has(key) && v.images?.[0]?.url) {
        imgMap.set(key, v.images[0].url);
      }
    });

    const sorted = [...variants].sort((a, b) => {
      const keyA = `${(a.color?.name || "Standard").toLowerCase()}::${(a.color?.hex || "#000000").toLowerCase()}`;
      const keyB = `${(b.color?.name || "Standard").toLowerCase()}::${(b.color?.hex || "#000000").toLowerCase()}`;
      const colorDiff = colorOrder.indexOf(keyA) - colorOrder.indexOf(keyB);
      if (colorDiff !== 0) return colorDiff;
      const rankA = sizeRank.indexOf((a.size?.label || "FREE").toUpperCase());
      const rankB = sizeRank.indexOf((b.size?.label || "FREE").toUpperCase());
      return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB);
    });

    return { sortedVariants: sorted, colorImageMap: imgMap };
  }, [variants]);
  const errorMessage = extractExactError(error);

  const totalInStock = product?.stock?.inStock ?? 0;
  const totalReserved = product?.stock?.reserved ?? 0;
  const currency = product?.price?.currency || "INR";
  const isListed = product?.status === "listed";

  return (
    <SellerShell
      title={product?.title || "Product Preview"}
      action={
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/product/${slug}`}
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Buyer Page
          </Link>
          <Link
            to={`/seller/edit-product/${slug}`}
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] hover:text-[#8EAF20] transition-colors"
          >
            Edit Details
          </Link>
          <Link
            to={`/seller/edit-product/${slug}/variants`}
            className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            + Manage Variants
          </Link>
        </div>
      }
    >
      {errorMessage && !product && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {loading && !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading product preview...
        </div>
      ) : !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center space-y-4">
          <p className="text-sm text-[#A0A0A8]">Product not found.</p>
          <Link
            to="/seller/inventory"
            className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5]"
          >
            Back to Inventory
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Seller Status & Stock Summary Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded border border-[#222226] bg-[#121215] p-5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Listing Status
              </p>
              <div>
                <span
                  className={`inline-flex rounded px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${
                    isListed
                      ? "bg-[#8EAF20]/15 text-[#8EAF20] border border-[#8EAF20]/40"
                      : "bg-[#18181C] text-[#A0A0A8] border border-[#222226]"
                  }`}
                >
                  {product.status || "unlisted"}
                </span>
              </div>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Total Stock
              </p>
              <p className="text-2xl font-bold text-[#F3F3F5]">
                {totalInStock}
                {totalReserved > 0 && (
                  <span className="ml-2 text-xs font-normal text-[#A0A0A8]">
                    ({totalReserved} reserved)
                  </span>
                )}
              </p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Variants
              </p>
              <p className="text-2xl font-bold text-[#F3F3F5]">
                {variants.length || 1}
              </p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Starting Price
              </p>
              <p className="text-2xl font-bold text-[#8EAF20]">
                {formatPrice(
                  product.price?.discountedPrice ?? product.price?.basePrice,
                  currency,
                )}
              </p>
            </div>
          </div>

          {/* Product Overview Card */}
          <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222226] pb-5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#A0A0A8]">
                  <span className="uppercase tracking-[0.12em] text-[#8EAF20] font-semibold">
                    {getCategoryLabel(product.category)}
                  </span>
                  <span>&bull;</span>
                  <span className="font-mono">SKU: {product.sku}</span>
                </div>
                <h2 className="text-xl font-semibold text-[#F3F3F5]">
                  {product.title}
                </h2>
              </div>

              <Link
                to="/seller/inventory"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-[#F3F3F5] self-start sm:self-center"
              >
                &larr; Inventory
              </Link>
            </div>

            {/* Product Images Strip */}
            {product.images?.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                  Media ({product.images.length})
                </p>
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <div
                      key={img.fileId || img.url || idx}
                      className="relative h-28 w-22 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]"
                    >
                      <img
                        src={getOptimizedImageUrl(img.url, 240)}
                        alt={`${product.title} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute left-1 top-1 rounded bg-[#8EAF20] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#0B0B0C]">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formatted Description */}
            <div className="space-y-2 border-t border-[#222226] pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Description
              </p>
              <RichDescription text={product.description} />
            </div>
          </div>

          {/* All Variants Breakdown */}
          <div className="rounded border border-[#222226] bg-[#121215] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#222226] px-6 py-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
                Variants ({variants.length})
              </h2>
              <Link
                to={`/seller/edit-product/${slug}/variants`}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline"
              >
                Manage Variants
              </Link>
            </div>

            {variants.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-[#A0A0A8]">
                No separate variants configured.
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#222226] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                        <th className="px-6 py-3.5">Variant</th>
                        <th className="px-6 py-3.5">SKU</th>
                        <th className="px-6 py-3.5">Size</th>
                        <th className="px-6 py-3.5">Price</th>
                        <th className="px-6 py-3.5">Stock</th>
                        <th className="px-6 py-3.5">Attributes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222226] text-sm">
                      {sortedVariants.map((v) => {
                        const colorKey = `${(v.color?.name || "Standard").toLowerCase()}::${(v.color?.hex || "#000000").toLowerCase()}`;
                        const vThumb =
                          v.images?.[0]?.url ||
                          colorImageMap.get(colorKey) ||
                          product.images?.[0]?.url;
                        const vCurr = v.price?.currency || currency;
                        const attrs = Object.entries(v.customAttributes || {});
                        return (
                          <tr key={v._id || v.sku}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-8 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
                                  {vThumb && (
                                    <img
                                      src={getOptimizedImageUrl(vThumb, 120)}
                                      alt={v.color?.name || "Variant"}
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className="h-3 w-3 rounded-full border border-white/20"
                                    style={{
                                      backgroundColor: v.color?.hex || "#000000",
                                    }}
                                  />
                                  <span className="font-medium text-[#F3F3F5]">
                                    {v.color?.name || "Standard"}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono text-xs text-[#A0A0A8]">
                              {v.sku}
                            </td>
                            <td className="px-6 py-4 text-[#F3F3F5]">
                              {formatSizeText(v.size)}
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-medium text-[#F3F3F5]">
                                {formatPrice(
                                  v.price?.discountedPrice ?? v.price?.basePrice,
                                  vCurr,
                                )}
                              </span>
                              {v.price?.discountedPrice < v.price?.basePrice && (
                                <span className="ml-2 text-xs text-[#A0A0A8] line-through">
                                  {formatPrice(v.price?.basePrice, vCurr)}
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={
                                  (v.stock?.inStock ?? 0) <= 15
                                    ? "text-[#8EAF20] font-medium"
                                    : "text-[#F3F3F5]"
                                }
                              >
                                {v.stock?.inStock ?? 0}
                              </span>
                              {(v.stock?.reserved ?? 0) > 0 && (
                                <span className="ml-1 text-xs text-[#A0A0A8]">
                                  ({v.stock.reserved} res.)
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              {attrs.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {attrs.map(([k, val]) => (
                                    <span
                                      key={k}
                                      className="rounded border border-[#222226] bg-[#0B0B0C] px-2 py-0.5 text-[11px] text-[#A0A0A8]"
                                    >
                                      {k}: {val}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs text-[#A0A0A8]/50">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Variant Cards */}
                <div className="md:hidden divide-y divide-[#222226]">
                  {sortedVariants.map((v) => {
                    const vCurr = v.price?.currency || currency;
                    return (
                      <div key={v._id || v.sku} className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full border border-white/20"
                              style={{
                                backgroundColor: v.color?.hex || "#000000",
                              }}
                            />
                            <span className="text-sm font-medium text-[#F3F3F5]">
                              {v.color?.name || "Standard"} &bull;{" "}
                              {formatSizeText(v.size)}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-[#F3F3F5]">
                            {formatPrice(
                              v.price?.discountedPrice ?? v.price?.basePrice,
                              vCurr,
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#A0A0A8]">
                          <span className="font-mono">{v.sku}</span>
                          <span>Stock: {v.stock?.inStock ?? 0}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </SellerShell>
  );
};

export default ProductPreview;
