import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useCart } from "../../cart/hooks/useCart.js";
import { useWishlist } from "../../wishlist/hooks/useWishlist.js";
import RichDescription from "../components/RichDescription.jsx";
import ProductReviews from "../../review/components/ProductReviews.jsx";
import {
  extractProductItem,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

function formatSizeText(size) {
  const label = size?.label || "FREE";
  const inches = Number(size?.inches || 0);
  return inches > 0 ? `${label} (${inches})` : label;
}

/**
 * Product Detail page resolved via `:slug`.
 * Supports variant color/size selection (deduplicated colors, conditional size
 * selector, `M (38)` vs `FREE` formatting), Add to Cart & Buy Now buttons, and
 * formatted description + customAttributes below the action buttons.
 */
const Product = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { fromInventory, status: linkStatus } = location.state || {};

  const { handleGetProductDetails } = useProduct();
  const { handleAddToCart } = useCart();
  const { handleToggleWishlist } = useWishlist();
  const { selectedProduct, loading, error } = useSelector(
    (state) => state.product,
  );
  const { loading: cartLoading, error: cartError } = useSelector(
    (state) => state.cart,
  );
  const {
    items: wishlistItems,
    togglingId: wishlistTogglingId,
    error: wishlistError,
  } = useSelector((state) => state.wishlist);
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const [cartToast, setCartToast] = useState(null);

  useEffect(() => {
    if (!cartToast) return;
    const timer = setTimeout(() => setCartToast(null), 3500);
    return () => clearTimeout(timer);
  }, [cartToast]);

  const [selectedImage, setSelectedImage] = useState({ slug, index: 0 });
  const [selectedVariantState, setSelectedVariantState] = useState({
    slug,
    variantId: null,
  });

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

  const variants = useMemo(() => product?.variants || [], [product]);

  const activeVariant = useMemo(() => {
    if (variants.length === 0) return null;
    if (selectedVariantState.slug === slug && selectedVariantState.variantId) {
      const found = variants.find(
        (v) => v._id === selectedVariantState.variantId,
      );
      if (found) return found;
    }
    return variants[0];
  }, [variants, selectedVariantState, slug]);

  // Deduplicate colors so 3 sizes in White show 1 White swatch
  const uniqueColors = useMemo(() => {
    const map = new Map();
    variants.forEach((v) => {
      const name = v.color?.name || "Standard";
      const hex = v.color?.hex || "#000000";
      const key = `${name.toLowerCase()}::${hex.toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, { key, name, hex });
      }
    });
    return Array.from(map.values());
  }, [variants]);

  const activeColorKey = activeVariant
    ? `${(activeVariant.color?.name || "Standard").toLowerCase()}::${(
        activeVariant.color?.hex || "#000000"
      ).toLowerCase()}`
    : null;

  // Sizes available for the currently selected color
  const sizesForActiveColor = useMemo(() => {
    if (!activeColorKey) return [];
    const seen = new Set();
    const list = [];
    variants.forEach((v) => {
      const key = `${(v.color?.name || "Standard").toLowerCase()}::${(
        v.color?.hex || "#000000"
      ).toLowerCase()}`;
      if (key === activeColorKey) {
        const sizeKey = `${v.size?.label || "FREE"}::${v.size?.inches || 0}`;
        if (!seen.has(sizeKey)) {
          seen.add(sizeKey);
          list.push({
            variantId: v._id,
            label: v.size?.label || "FREE",
            inches: v.size?.inches || 0,
            inStock: Math.max(
              0,
              (v.stock?.inStock ?? 0) - (v.stock?.reserved ?? 0),
            ),
          });
        }
      }
    });
    return list;
  }, [variants, activeColorKey]);

  const hideSizeSelector =
    variants.length === 0 ||
    (variants.length === 1 &&
      (variants[0]?.size?.label || "FREE").toUpperCase() === "FREE");

  const hideColorSelector =
    variants.length === 0 ||
    (uniqueColors.length === 1 &&
      uniqueColors[0].name.toLowerCase() === "standard");

  const handleSelectColor = (colorKey) => {
    const activeSizeLabel = activeVariant?.size?.label;
    const matching = variants.filter((v) => {
      const key = `${(v.color?.name || "Standard").toLowerCase()}::${(
        v.color?.hex || "#000000"
      ).toLowerCase()}`;
      return key === colorKey;
    });
    const sameSize = matching.find((v) => v.size?.label === activeSizeLabel);
    const next = sameSize || matching[0];
    if (next) {
      setSelectedVariantState({ slug, variantId: next._id });
      setSelectedImage({ slug, index: 0 });
    }
  };

  const handleSelectSize = (variantId) => {
    setSelectedVariantState({ slug, variantId });
    setSelectedImage({ slug, index: 0 });
  };

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || error?.errors?.[0]?.msg || null;

  const images =
    activeVariant?.images?.length > 0
      ? activeVariant.images
      : product?.images || [];
  const activeImageIndex =
    selectedImage.slug === slug && selectedImage.index < images.length
      ? selectedImage.index
      : 0;
  const activeImage = images[activeImageIndex]?.url || images[0]?.url;

  const activePrice = activeVariant?.price || product?.price || {};
  const currency = activePrice.currency || "INR";
  const basePrice = activePrice.basePrice;
  const discountedPrice = activePrice.discountedPrice;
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

  const inStock = activeVariant
    ? Math.max(
        0,
        (activeVariant.stock?.inStock ?? 0) -
          (activeVariant.stock?.reserved ?? 0),
      )
    : Math.max(
        0,
        (product?.stock?.inStock ?? 0) - (product?.stock?.reserved ?? 0),
      );
  const showLowStock = inStock > 0 && inStock <= 15;
  const isOutOfStock = inStock === 0;

  const displaySku = activeVariant?.sku || product?.sku;
  const customAttrEntries = Object.entries(
    activeVariant?.customAttributes || {},
  );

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

  const handleAddAction = async (goToCart = false) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    const targetVariantId = activeVariant?._id || product?._id;
    if (!targetVariantId) return;
    setCartToast(null);
    const ok = await handleAddToCart(product.slug, targetVariantId, 1);
    if (ok) {
      if (goToCart) {
        navigate("/cart");
      } else {
        setCartToast({
          title: product.title,
          variantText: `${activeVariant?.color?.name || "Standard"} • ${formatSizeText(activeVariant?.size)}`,
        });
      }
    }
  };

  const handleBuyNow = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (!product?._id || !activeVariant?._id || isOutOfStock) return;
    navigate("/checkout", {
      state: {
        directBuyItem: {
          productId: product._id,
          variantId: activeVariant._id,
          quantity: 1,
          title: product.title,
          slug: product.slug,
          sku: activeVariant.sku,
          image: activeVariant.images?.[0]?.url || product.images?.[0]?.url || "",
          size: activeVariant.size,
          color: activeVariant.color,
          unitPrice: activeVariant.price,
        },
      },
    });
  };

  const isWishlisted = Boolean(
    product?._id && wishlistItems.some((i) => i.product?._id === product._id),
  );

  const handleToggleWishlistBtn = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (!product?._id) return;
    handleToggleWishlist(product._id, activeVariant?._id || null);
  };

  return (
    <div className="flex-1 flex flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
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

        {errorMessage && !isUnlistedError && (
          <div
            role="alert"
            className="mb-10 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {loading && !product ? (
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

            {/* Right: Product Info, Attributes, Actions, then Description */}
            <div className="lg:col-span-5 flex flex-col justify-start space-y-7 lg:sticky lg:top-24 lg:self-start">
              {/* Header & Pricing */}
              <div className="space-y-3 border-b border-[#222226] pb-7">
                <div className="flex items-center justify-between gap-4">
                  <Link
                    to={`/?category=${encodeURIComponent(categoryName)}`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8EAF20] hover:bg-[#8EAF20] hover:text-[#0B0B0C] transition-colors"
                  >
                    <span>{categoryName}</span>
                  </Link>

                  {displaySku && (
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A0A0A8]">
                      SKU: {displaySku}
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

              {/* Stock Left Indicator — Shown only when <= 15 or 0 */}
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

              {/* Variant Attributes: Color */}
              {!hideColorSelector && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                    <span className="text-[#A0A0A8]">Color</span>
                    <span className="text-[#F3F3F5]">
                      {activeVariant?.color?.name || "Standard"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {uniqueColors.map((clr) => {
                      const isSelected = clr.key === activeColorKey;
                      return (
                        <button
                          key={clr.key}
                          type="button"
                          onClick={() => handleSelectColor(clr.key)}
                          title={clr.name}
                          className={`inline-flex items-center gap-2 rounded border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#F3F3F5]"
                              : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:border-[#F3F3F5]/30"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/20"
                            style={{ backgroundColor: clr.hex }}
                          />
                          <span>{clr.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Variant Attributes: Size (hidden when FREE & single variant) */}
              {!hideSizeSelector && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                    <span className="text-[#A0A0A8]">Size</span>
                    <span className="text-[#F3F3F5]">
                      {formatSizeText(activeVariant?.size)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {sizesForActiveColor.map((sz) => {
                      const isSelected = activeVariant?._id === sz.variantId;
                      return (
                        <button
                          key={sz.variantId}
                          type="button"
                          onClick={() => handleSelectSize(sz.variantId)}
                          className={`rounded border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                              : sz.inStock === 0
                                ? "border-[#222226] bg-[#121215] text-[#A0A0A8]/50 line-through"
                                : "border-[#222226] bg-[#121215] text-[#F3F3F5] hover:border-[#8EAF20]/60"
                          }`}
                        >
                          {formatSizeText(sz)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add to Cart, Buy Now & Wishlist */}
              <div className="space-y-3 pt-1">
                {(cartError || wishlistError) && (
                  <p className="text-xs text-red-300">
                    {typeof (cartError || wishlistError) === "string"
                      ? cartError || wishlistError
                      : (cartError || wishlistError)?.message ||
                        (cartError || wishlistError)?.error}
                  </p>
                )}
                <div className="flex items-stretch gap-3">
                  <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isOutOfStock || cartLoading}
                      onClick={() => handleAddAction(false)}
                      className="w-full rounded border border-[#8EAF20] bg-[#121215] hover:bg-[#8EAF20]/10 disabled:opacity-45 disabled:cursor-not-allowed px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20] transition-colors cursor-pointer"
                    >
                      {isOutOfStock
                        ? "Unavailable"
                        : cartLoading
                          ? "Adding..."
                          : "Add to Cart"}
                    </button>
                    <button
                      type="button"
                      disabled={isOutOfStock || cartLoading}
                      onClick={handleBuyNow}
                      className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label={
                      isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    disabled={wishlistTogglingId === product._id}
                    onClick={handleToggleWishlistBtn}
                    className={`flex shrink-0 items-center justify-center rounded border px-4 transition-colors disabled:opacity-50 cursor-pointer ${
                      isWishlisted
                        ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                        : "border-[#222226] bg-[#121215] text-[#F3F3F5] hover:border-[#8EAF20]"
                    }`}
                  >
                    <svg
                      className={`h-5 w-5 ${
                        isWishlisted ? "fill-[#8EAF20]" : "fill-none"
                      }`}
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      aria-hidden="true"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Custom Attributes */}
              {customAttrEntries.length > 0 && (
                <div className="border-t border-[#222226] pt-6 space-y-3">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
                    Specifications
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {customAttrEntries.map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2.5"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A0A0A8]">
                          {k}
                        </p>
                        <p className="text-sm font-medium text-[#F3F3F5] mt-0.5">
                          {v}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description (Below Attributes & Action Buttons) */}
              <div className="border-t border-[#222226] pt-6 space-y-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
                  Details
                </h2>
                <RichDescription text={product.description} />
              </div>
            </div>
          </div>
        )}

        {product && (
          <ProductReviews
            product={product}
            selectedVariantId={activeVariant?._id}
          />
        )}
      </main>

      {/* Added to Cart Toast Popup */}
      {cartToast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 w-full max-w-sm rounded border border-[#8EAF20]/50 bg-[#121215] p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#8EAF20]" />
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20]">
                  Added to Cart
                </p>
                <p className="text-sm font-medium text-[#F3F3F5] line-clamp-1">
                  {cartToast.title}
                </p>
                <p className="text-xs text-[#A0A0A8]">
                  {cartToast.variantText}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCartToast(null)}
              aria-label="Dismiss notification"
              className="text-sm text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
            >
              &times;
            </button>
          </div>

          <div className="mt-3 flex justify-end border-t border-[#222226] pt-2.5">
            <Link
              to="/cart"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline"
            >
              View Cart &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Product;
