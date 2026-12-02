import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useReview } from "../hooks/useReview.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

const MAX_REVIEW_IMAGES = 5;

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

const StarIcons = ({ rating = 0, sizeClass = "h-4 w-4" }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        className={`${sizeClass} ${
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
 * Customer Reviews section for Product Details page.
 */
const ProductReviews = ({ product, selectedVariantId }) => {
  const {
    handleGetProductReviews,
    handleSubmitReview,
    handleToggleHelpful,
    handleDeleteReview,
  } = useReview();

  const { reviews, ratingBreakdown, pagination, loading, submitting, error } =
    useSelector((state) => state.review);
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;
  const currentUserId = currentUser?._id || currentUser?.id;

  const [starFilter, setStarFilter] = useState(null);
  const [sortBy, setSortBy] = useState("newest");

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [localError, setLocalError] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);

  useEffect(() => {
    if (!product?._id) return;
    const params = { sort: sortBy };
    if (starFilter) params.rating = starFilter;
    handleGetProductReviews(product._id, params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?._id, starFilter, sortBy]);

  const validReviews = useMemo(
    () => (reviews || []).filter((r) => r && r._id),
    [reviews],
  );

  const totalCount = useMemo(() => {
    if (typeof pagination?.total === "number") return pagination.total;
    if (typeof pagination?.totalReviews === "number") {
      return pagination.totalReviews;
    }
    return Object.values(ratingBreakdown || {}).reduce(
      (sum, n) => sum + (Number(n) || 0),
      0,
    );
  }, [pagination, ratingBreakdown]);

  const averageRating = useMemo(() => {
    if (typeof product?.ratings?.average === "number") {
      return product.ratings.average;
    }
    const breakdownSum = [1, 2, 3, 4, 5].reduce(
      (acc, star) => acc + star * (Number(ratingBreakdown?.[star]) || 0),
      0,
    );
    const breakdownCount = [1, 2, 3, 4, 5].reduce(
      (acc, star) => acc + (Number(ratingBreakdown?.[star]) || 0),
      0,
    );
    return breakdownCount > 0 ? breakdownSum / breakdownCount : 0;
  }, [product, ratingBreakdown]);

  const handleImagePick = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setLocalError(null);

    const remaining = MAX_REVIEW_IMAGES - selectedFiles.length;
    if (remaining <= 0) {
      setLocalError(`Maximum ${MAX_REVIEW_IMAGES} review photos allowed.`);
      return;
    }

    const added = files.slice(0, remaining).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
    }));

    setSelectedFiles((prev) => [...prev, ...added]);
  };

  const handleRemovePreview = (idx) => {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!rating || rating < 1 || rating > 5) {
      setLocalError("Please select a 1 to 5 star rating.");
      return;
    }
    if (!comment.trim()) {
      setLocalError("Review comment is required.");
      return;
    }

    setLocalError(null);
    const created = await handleSubmitReview(product._id, {
      rating,
      title: title.trim(),
      comment: comment.trim(),
      variantId: selectedVariantId || null,
      images: selectedFiles.map((f) => f.file),
    });

    if (created) {
      selectedFiles.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      setTitle("");
      setComment("");
      setRating(5);
      setSelectedFiles([]);
      setShowForm(false);
    }
  };

  const activeError = localError || extractExactError(error);

  return (
    <section className="mt-16 border-t border-[#222226] pt-14 space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2
          className="text-2xl font-bold tracking-tight text-[#F3F3F5]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Customer Reviews
        </h2>

        {currentUser ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="self-start sm:self-auto rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
          >
            {showForm ? "Cancel" : "Write a Review"}
          </button>
        ) : (
          <Link
            to="/login"
            className="self-start sm:self-auto rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Sign in to Review
          </Link>
        )}
      </div>

      {activeError && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {activeError}
        </div>
      )}

      {/* Write / Edit Review Form */}
      {showForm && currentUser && (
        <form
          onSubmit={handleFormSubmit}
          className="rounded border border-[#222226] bg-[#121215] p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              Rating
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 cursor-pointer"
                >
                  <svg
                    className={`h-6 w-6 transition-colors ${
                      star <= rating
                        ? "fill-[#8EAF20] text-[#8EAF20]"
                        : "fill-none text-[#A0A0A8] hover:text-[#8EAF20]"
                    }`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              ))}
              <span className="ml-2 text-xs font-medium text-[#A0A0A8]">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="review-title"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Title (Optional)
            </label>
            <input
              id="review-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience"
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="review-comment"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Review
            </label>
            <textarea
              id="review-comment"
              rows={4}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the fabric, stitching, and fit?"
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none resize-y"
            />
          </div>

          {/* Multi-image picker (up to 5) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Photos ({selectedFiles.length}/{MAX_REVIEW_IMAGES})
              </span>
              <label
                htmlFor="review-images"
                className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] cursor-pointer"
              >
                + Add Photos
                <input
                  id="review-images"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={selectedFiles.length >= MAX_REVIEW_IMAGES}
                  onChange={handleImagePick}
                  className="sr-only"
                />
              </label>
            </div>

            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {selectedFiles.map((f, idx) => (
                  <div
                    key={f.previewUrl}
                    className="relative h-20 w-16 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]"
                  >
                    <img
                      src={f.previewUrl}
                      alt={f.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePreview(idx)}
                      aria-label={`Remove ${f.name}`}
                      className="absolute right-1 top-1 rounded bg-[#0B0B0C]/85 px-1.5 py-0.5 text-[10px] text-[#F3F3F5] hover:text-red-400 cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-[#222226] pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-55 disabled:cursor-not-allowed px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      )}

      {/* Rating Summary + Reviews List */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Rating Summary & Star Filters */}
        <aside className="lg:col-span-4 space-y-6 rounded border border-[#222226] bg-[#121215] p-6 self-start">
          <div className="flex items-baseline justify-between border-b border-[#222226] pb-5">
            <div>
              <p className="text-4xl font-bold text-[#F3F3F5]">
                {averageRating.toFixed(1)}
              </p>
              <div className="mt-1">
                <StarIcons rating={averageRating} />
              </div>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              {totalCount} {totalCount === 1 ? "Review" : "Reviews"}
            </p>
          </div>

          <div className="space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(ratingBreakdown?.[star]) || 0;
              const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              const active = starFilter === star;

              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStarFilter(active ? null : star)}
                  className={`flex w-full items-center gap-3 rounded px-2 py-1 text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-[#8EAF20]/10 text-[#8EAF20]"
                      : "text-[#A0A0A8] hover:text-[#F3F3F5]"
                  }`}
                >
                  <span className="w-8 text-left font-semibold">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#0B0B0C] border border-[#222226]">
                    <div
                      className="h-full bg-[#8EAF20]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono">{count}</span>
                </button>
              );
            })}
          </div>

          {starFilter && (
            <button
              type="button"
              onClick={() => setStarFilter(null)}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] cursor-pointer"
            >
              Clear Filter
            </button>
          )}
        </aside>

        {/* Right: Sort Toolbar & Review Cards */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#222226] pb-4">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              {starFilter ? `${starFilter}★ Reviews` : "All Reviews"}
            </span>

            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="helpful">Most Helpful</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
          </div>

          {loading ? (
            <div className="rounded border border-[#222226] bg-[#121215] p-10 text-center text-sm text-[#A0A0A8]">
              Loading reviews...
            </div>
          ) : validReviews.length === 0 ? (
            <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
              {starFilter
                ? `No ${starFilter}-star reviews yet.`
                : "No reviews yet. Be the first to review this product."}
            </div>
          ) : (
            <div className="space-y-4">
              {validReviews.map((rev) => {
                const isHelpfulActive =
                  currentUserId && rev.helpfulVotes?.includes(currentUserId);
                const isOwner =
                  currentUserId && rev.user?._id === currentUserId;

                return (
                  <article
                    key={rev._id}
                    className="rounded border border-[#222226] bg-[#121215] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-semibold text-[#F3F3F5]">
                            {rev.user?.fullName || rev.user?.name || "Member"}
                          </span>
                          {rev.isVerifiedPurchase && (
                            <span className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8EAF20]">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <StarIcons rating={rev.rating} sizeClass="h-3.5 w-3.5" />
                          <span className="text-xs text-[#A0A0A8]">
                            {formatDate(rev.createdAt)}
                          </span>
                        </div>
                      </div>

                      {isOwner && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDeleteReview(rev._id, product._id)}
                          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-red-300 disabled:opacity-45 cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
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
                          <button
                            key={img.fileId || img.url || idx}
                            type="button"
                            onClick={() => setLightboxUrl(img.url)}
                            className="h-16 w-14 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] cursor-pointer"
                          >
                            <img
                              src={getOptimizedImageUrl(img.url, 200)}
                              alt={`Review photo ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-[#222226] pt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleHelpful(rev._id)}
                        className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          isHelpfulActive
                            ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                            : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
                        }`}
                      >
                        <span>Helpful</span>
                        <span className="font-mono">({rev.helpfulCount ?? 0})</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Review Image Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded border border-[#222226] bg-[#121215]"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 rounded bg-[#0B0B0C]/90 px-2.5 py-1 text-sm text-[#F3F3F5] hover:text-[#8EAF20] cursor-pointer"
            >
              &times;
            </button>
            <img
              src={getOptimizedImageUrl(lightboxUrl, 1000)}
              alt="Customer review"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default ProductReviews;
