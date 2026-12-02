import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../../product/hooks/useProduct.js";
import { useReview } from "../hooks/useReview.js";
import { getProductReviews } from "../services/review.api.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { extractProductList } from "../../product/utils/formatPrice.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

const StarIcons = ({ rating = 0 }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        className={`h-3.5 w-3.5 ${
          star <= Math.round(rating)
            ? "fill-[#8EAF20] text-[#8EAF20]"
            : "fill-none text-[#222226]"
        }`}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </span>
);

/**
 * SellerReviews (/seller/reviews).
 * Displays customer reviews across the seller's products with product selector,
 * star rating filter, and sort dropdown.
 */
const SellerReviews = () => {
  const { handleGetSellerInventory } = useProduct();
  const { handleGetProductReviews } = useReview();

  const { sellerInventory, loading: inventoryLoading } = useSelector(
    (state) => state.product,
  );
  const { reviews: singleProductReviews, loading: reviewLoading, error } =
    useSelector((state) => state.review);

  const [selectedProductId, setSelectedProductId] = useState("all");
  const [starFilter, setStarFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [allReviews, setAllReviews] = useState([]);
  const [allLoading, setAllLoading] = useState(false);
  const [allError, setAllError] = useState(null);

  useEffect(() => {
    handleGetSellerInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inventory = useMemo(
    () => extractProductList(sellerInventory),
    [sellerInventory],
  );

  const productMap = useMemo(() => {
    const map = new Map();
    inventory.forEach((p) => {
      if (p?._id) map.set(p._id, p);
    });
    return map;
  }, [inventory]);

  useEffect(() => {
    if (inventory.length === 0) return;

    const params = { sort: sortBy };
    if (starFilter !== "all") params.rating = Number(starFilter);

    if (selectedProductId !== "all") {
      handleGetProductReviews(selectedProductId, params);
      return;
    }

    let cancelled = false;
    const fetchAll = async () => {
      setAllLoading(true);
      setAllError(null);
      try {
        const responses = await Promise.all(
          inventory.map((p) =>
            getProductReviews(p._id, params).then((res) =>
              (res.reviews || [])
                .filter((r) => r && r._id)
                .map((r) => ({ ...r, product: r.product || p._id })),
            ),
          ),
        );
        if (!cancelled) {
          const merged = responses.flat();
          if (sortBy === "helpful") {
            merged.sort(
              (a, b) => (b.helpfulCount ?? 0) - (a.helpfulCount ?? 0),
            );
          } else if (sortBy === "lowest") {
            merged.sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));
          } else {
            merged.sort(
              (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
            );
          }
          setAllReviews(merged);
        }
      } catch (err) {
        if (!cancelled) {
          setAllError(err?.response?.data || { message: err.message });
        }
      } finally {
        if (!cancelled) setAllLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inventory, selectedProductId, starFilter, sortBy]);

  const displayedReviews = useMemo(() => {
    const raw =
      selectedProductId === "all" ? allReviews : singleProductReviews || [];
    return raw.filter((r) => r && r._id);
  }, [selectedProductId, allReviews, singleProductReviews]);

  const isLoading =
    inventoryLoading ||
    (selectedProductId === "all" ? allLoading : reviewLoading);
  const errorMessage = extractExactError(
    selectedProductId === "all" ? allError : error,
  );

  return (
    <SellerShell
      title="Reviews"
      subtitle="Monitor customer feedback across your products."
    >
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "5", "4", "3", "2", "1"].map((star) => {
            const active = starFilter === star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setStarFilter(star)}
                className={`rounded border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  active
                    ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                    : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                {star === "all" ? "All" : `${star}★`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            aria-label="Filter by product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2.5 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
          >
            <option value="all">All Products</option>
            {inventory.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort reviews"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2.5 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="helpful">Most Helpful</option>
            <option value="lowest">Lowest Rated</option>
          </select>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading reviews...
        </div>
      ) : displayedReviews.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          No reviews match the selected filters.
        </div>
      ) : (
        <div className="space-y-4">
          {displayedReviews.map((rev) => {
            const prodId =
              typeof rev.product === "string" ? rev.product : rev.product?._id;
            const prod =
              productMap.get(prodId) ||
              (typeof rev.product === "object" ? rev.product : null);
            const prodThumb = prod?.images?.[0]?.url;

            return (
              <article
                key={rev._id}
                className="rounded border border-[#222226] bg-[#121215] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222226] pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
                      {prodThumb && (
                        <img
                          src={getOptimizedImageUrl(prodThumb, 120)}
                          alt={prod?.title || "Product"}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <Link
                        to={
                          prod?.slug
                            ? `/seller/product/${prod.slug}`
                            : "/seller/inventory"
                        }
                        className="text-sm font-semibold text-[#F3F3F5] hover:text-[#8EAF20]"
                      >
                        {prod?.title || "Product"}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2.5 mt-1">
                        <StarIcons rating={rev.rating} />
                        <span className="text-xs text-[#A0A0A8]">
                          {formatDate(rev.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium text-[#F3F3F5]">
                      {rev.user?.fullName || rev.user?.name || "Member"}
                    </span>
                    {rev.isVerifiedPurchase && (
                      <span className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8EAF20]">
                        Verified Purchase
                      </span>
                    )}
                    <span className="rounded border border-[#222226] bg-[#0B0B0C] px-2.5 py-0.5 text-xs text-[#A0A0A8]">
                      Helpful: {rev.helpfulCount ?? 0}
                    </span>
                  </div>
                </div>

                {rev.title && (
                  <h3 className="text-sm font-semibold text-[#F3F3F5]">
                    {rev.title}
                  </h3>
                )}

                <p className="text-sm leading-relaxed text-[#A0A0A8]">
                  {rev.comment}
                </p>

                {rev.images?.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {rev.images.map((img, idx) => (
                      <div
                        key={img.fileId || img.url || idx}
                        className="h-16 w-14 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]"
                      >
                        <img
                          src={getOptimizedImageUrl(img.url, 200)}
                          alt={`Customer review ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </SellerShell>
  );
};

export default SellerReviews;
