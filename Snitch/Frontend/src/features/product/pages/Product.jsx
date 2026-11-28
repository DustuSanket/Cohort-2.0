import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import StorefrontNavbar from "../components/StorefrontNavbar.jsx";
import RichDescription from "../components/RichDescription.jsx";
import {
  extractProductItem,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

/**
 * Product Detail page resolved via `:slug`.
 * Features a vertical left thumbnail rail on desktop, back button, clickable
 * category link, discount percentage badge, low-stock indicator (<= 15), and
 * formatted bullet/bold description.
 */
const Product = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { fromInventory, status: linkStatus } = location.state || {};
  const { handleGetProductDetails } = useProduct();
  const { selectedProduct, loading, error } = useSelector(
    (state) => state.product,
  );

  const [selectedImage, setSelectedImage] = useState({ slug, index: 0 });
  const activeImageIndex = selectedImage.slug === slug ? selectedImage.index : 0;

  useEffect(() => {
    if (slug) {
      handleGetProductDetails(slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const product = useMemo(
    () => extractProductItem(selectedProduct),
    [selectedProduct],
  );

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || null;

  const images = product?.images || [];
  const activeImage = images[activeImageIndex]?.url || images[0]?.url;

  const currency = product?.price?.currency || "INR";
  const basePrice = product?.price?.basePrice;
  const discountedPrice = product?.price?.discountedPrice;
  const hasDiscount =
    basePrice !== undefined &&
    discountedPrice !== undefined &&
    Number(discountedPrice) < Number(basePrice);
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(basePrice) - Number(discountedPrice)) / Number(basePrice)) *
          100,
      )
    : 0;

  const inStock = product?.stock?.inStock ?? 0;
  const showLowStock = inStock > 0 && inStock <= 15;
  const isOutOfStock = inStock === 0;

  const categoryName = getCategoryLabel(product?.category);

  const isUnlistedError =
    linkStatus === "unlisted" ||
    product?.status === "unlisted" ||
    (errorMessage && errorMessage.toLowerCase().includes("unlisted"));

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      <StorefrontNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8 sm:px-10 sm:py-12 lg:px-16 lg:py-14">
        {/* Top Back + Breadcrumb Row */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors cursor-pointer"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span>Back</span>
          </button>

          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
            <Link to="/" className="hover:text-[#F3F3F5] transition-colors">
              Collection
            </Link>
            <span>/</span>
            {product?.category && (
              <>
                <Link
                  to={`/?category=${encodeURIComponent(categoryName)}`}
                  className="hover:text-[#8EAF20] transition-colors"
                >
                  {categoryName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#F3F3F5] truncate max-w-[180px] sm:max-w-xs">
              {product?.title || slug}
            </span>
          </nav>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-10 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-7 aspect-[3/4] rounded border border-[#222226] bg-[#121215]" />
            <div className="lg:col-span-5 space-y-6 py-4">
              <div className="h-3 w-24 rounded bg-[#18181C]" />
              <div className="h-9 w-3/4 rounded bg-[#18181C]" />
              <div className="h-6 w-32 rounded bg-[#18181C]" />
              <div className="h-28 w-full rounded bg-[#18181C]" />
            </div>
          </div>
        ) : !product || isUnlistedError ? (
          <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-5">
            <p className="text-lg font-medium text-[#F3F3F5]">
              {isUnlistedError ? "Unlisted Product" : "Product not found"}
            </p>
            <p className="text-sm text-[#A0A0A8]">
              {isUnlistedError
                ? "This product is currently unlisted. List it to view it on the storefront."
                : "This item may have been unlisted or the link is unavailable."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {isUnlistedError && (
                <Link
                  to={`/seller/edit-product/${slug}`}
                  className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
                >
                  Edit &amp; List Product
                </Link>
              )}
              <Link
                to={fromInventory ? "/seller/inventory" : "/"}
                className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
              >
                {fromInventory ? "Back to Inventory" : "Back to Collection"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Vertical Thumbnails + Main Image */}
            <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
              {images.length > 1 && (
                <div className="no-scrollbar flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:w-20 shrink-0 md:max-h-[680px]">
                  {images.slice(0, 7).map((img, idx) => {
                    const isActive = idx === activeImageIndex;
                    return (
                      <button
                        key={img.fileId || img.url || idx}
                        type="button"
                        onClick={() => setSelectedImage({ slug, index: idx })}
                        className={`w-16 md:w-full aspect-[3/4] shrink-0 overflow-hidden rounded border bg-[#121215] transition-colors cursor-pointer ${
                          isActive
                            ? "border-[#8EAF20]"
                            : "border-[#222226] opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={getOptimizedImageUrl(img.url, 240)}
                          alt={`${product.title} view ${idx + 1}`}
                          className="h-full w-full object-cover object-center"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex-1 aspect-[3/4] w-full overflow-hidden rounded border border-[#222226] bg-[#121215]">
                {activeImage ? (
                  <img
                    src={getOptimizedImageUrl(activeImage, 1000)}
                    alt={product.title}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.16em] text-[#A0A0A8]/50">
                    No Image Available
                  </div>
                )}
              </div>
            </div>

            {/* Right: Product Info */}
            <div className="lg:col-span-5 flex flex-col justify-start space-y-8 lg:sticky lg:top-24 lg:self-start">
              <div className="space-y-3 border-b border-[#222226] pb-8">
                <div className="flex items-center justify-between gap-4">
                  <Link
                    to={`/?category=${encodeURIComponent(categoryName)}`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8EAF20] hover:bg-[#8EAF20] hover:text-[#0B0B0C] transition-colors"
                  >
                    <span>{categoryName}</span>
                  </Link>

                  {product.sku && (
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A0A0A8]">
                      SKU: {product.sku}
                    </span>
                  )}
                </div>

                <h1
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F3F5]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {product.title}
                </h1>

                <div className="flex flex-wrap items-baseline gap-3 pt-2">
                  <span className="text-2xl font-semibold text-[#F3F3F5]">
                    {formatPrice(
                      hasDiscount ? discountedPrice : basePrice,
                      currency,
                    )}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-base text-[#A0A0A8] line-through">
                        {formatPrice(basePrice, currency)}
                      </span>
                      <span className="rounded bg-[#8EAF20] px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.1em] text-[#0B0B0C]">
                        {discountPct}% OFF
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Stock Left Field — Shown only when <= 15 products left (or Out of Stock) */}
              {showLowStock && (
                <div className="flex items-center gap-2.5 rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
                  <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
                  <span>Only {inStock} left in stock</span>
                </div>
              )}

              {isOutOfStock && (
                <div className="flex items-center gap-2.5 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-red-300">
                  <span>Out of stock</span>
                </div>
              )}

              {/* Formatted Description */}
              <div className="space-y-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
                  Details
                </h2>
                <RichDescription text={product.description} />
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  {isOutOfStock ? "Currently Unavailable" : "Add to Bag"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Product;
