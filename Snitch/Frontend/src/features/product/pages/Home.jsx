import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useWishlist } from "../../wishlist/hooks/useWishlist.js";
import editorialImage from "../../../assets/snitch-editorial.jpg";
import {
  extractProductList,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

/**
 * Storefront Home page for Snitch.
 * Compact editorial banner + Newest/Featured product grid filtered by navbar
 * `?category=` and `?q=` search params.
 */
const Home = () => {
  const navigate = useNavigate();
  const { handleGetAllProducts } = useProduct();
  const { handleToggleWishlist } = useWishlist();
  const { products, loading, error } = useSelector((state) => state.product);
  const { items: wishlistItems, togglingId: wishlistTogglingId } = useSelector(
    (state) => state.wishlist,
  );
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("q") || "";
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    handleGetAllProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productList = useMemo(() => extractProductList(products), [products]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cat = activeCategory.trim().toLowerCase();

    const filtered = productList.filter((item) => {
      const matchesCategory =
        !cat || getCategoryLabel(item.category).toLowerCase() === cat;
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.sku?.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    const getEffectivePrice = (item) =>
      Number(item.price?.discountedPrice ?? item.price?.basePrice ?? 0);

    const getDiscountPercent = (item) => {
      const base = Number(item.price?.basePrice ?? 0);
      const disc = Number(item.price?.discountedPrice ?? base);
      if (!base || disc >= base) return 0;
      return Math.round(((base - disc) / base) * 100);
    };

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === "discount") {
      sorted.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
    }
    return sorted;
  }, [productList, activeCategory, searchQuery, sortBy]);

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || error?.errors?.[0]?.msg || null;

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Compact Storefront Banner (Flat, Zero Gradients) */}
      <section className="border-b border-[#222226] bg-[#121215]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-8 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EAF20]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
              <span>Season 04</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Minimalist Streetwear. Curated Drops.
            </h1>
          </div>

          <div className="hidden md:block md:col-span-4 h-44 lg:h-48 border-l border-[#222226] overflow-hidden bg-[#0B0B0C]">
            <img
              src={editorialImage}
              alt="Snitch Season 04"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
        {/* Catalog Toolbar */}
        <section className="mb-8 flex flex-col gap-4 border-b border-[#222226] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2
              className="text-xl sm:text-2xl font-bold tracking-tight text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {activeCategory || "Newest & Featured"}
            </h2>
            <span className="text-xs font-medium text-[#A0A0A8]">
              ({filteredAndSortedProducts.length}{" "}
              {filteredAndSortedProducts.length === 1 ? "style" : "styles"})
            </span>

            {(activeCategory || searchQuery) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="catalog-sort"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest / Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </section>

        {/* Error State */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-8 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded border border-[#222226] bg-[#121215] overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] w-full bg-[#18181C]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#18181C] rounded" />
                  <div className="h-4 w-3/4 bg-[#18181C] rounded" />
                  <div className="h-4 w-1/3 bg-[#18181C] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
            <p className="text-base font-medium text-[#F3F3F5]">
              No matching garments found
            </p>
            {(searchQuery || activeCategory) && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex rounded border border-[#222226] bg-[#18181C] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] hover:border-[#8EAF20] transition-colors cursor-pointer"
              >
                Show All Products
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredAndSortedProducts.map((product) => {
              const primaryImage = product.images?.[0]?.url;
              const secondaryImage = product.images?.[1]?.url;
              const currency = product.price?.currency || "INR";
              const basePrice = product.price?.basePrice;
              const discountedPrice = product.price?.discountedPrice;
              const hasDiscount =
                basePrice !== undefined &&
                discountedPrice !== undefined &&
                Number(discountedPrice) < Number(basePrice);
              const discountPct = hasDiscount
                ? Math.round(
                    ((Number(basePrice) - Number(discountedPrice)) /
                      Number(basePrice)) *
                      100,
                  )
                : 0;
              const inStock = Math.max(
                0,
                (product.stock?.inStock ?? 0) - (product.stock?.reserved ?? 0),
              );
              const variants = product.variants || [];
              const uniqueColors = Array.from(
                new Map(
                  variants.map((v) => [
                    (v.color?.name || "Standard").toLowerCase(),
                    {
                      name: v.color?.name || "Standard",
                      hex: v.color?.hex || "#000000",
                    },
                  ]),
                ).values(),
              );

              return (
                <Link
                  key={product._id || product.slug || product.sku}
                  to={`/product/${product.slug || product._id}`}
                  className="group flex flex-col rounded border border-[#222226] bg-[#121215] overflow-hidden transition-colors hover:border-[#8EAF20]/70"
                >
                  {/* 3:4 Product Image Container */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#18181C]">
                    {primaryImage ? (
                      <>
                        <img
                          src={getOptimizedImageUrl(primaryImage, 600)}
                          alt={product.title}
                          className={`h-full w-full object-cover object-center transition-all duration-500 ${
                            secondaryImage
                              ? "group-hover:opacity-0"
                              : "group-hover:scale-[1.03]"
                          }`}
                        />
                        {secondaryImage && (
                          <img
                            src={getOptimizedImageUrl(secondaryImage, 600)}
                            alt={`${product.title} alternate view`}
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                          />
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.16em] text-[#A0A0A8]/50">
                        No Image
                      </div>
                    )}

                    {inStock > 0 && inStock <= 15 && (
                      <span className="absolute left-3 top-3 rounded bg-[#0B0B0C]/90 border border-[#8EAF20]/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8EAF20]">
                        {inStock} Left
                      </span>
                    )}

                    {/* Wishlist Heart Toggle */}
                    <button
                      type="button"
                      aria-label="Toggle wishlist"
                      disabled={wishlistTogglingId === product._id}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!currentUser) {
                          navigate("/login");
                          return;
                        }
                        handleToggleWishlist(
                          product._id,
                          variants[0]?._id || null,
                        );
                      }}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#222226] bg-[#0B0B0C]/85 text-[#F3F3F5] hover:border-[#8EAF20] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <svg
                        className={`h-4 w-4 ${
                          wishlistItems.some(
                            (w) => w.product?._id === product._id,
                          )
                            ? "fill-[#8EAF20] text-[#8EAF20]"
                            : "fill-none text-[#F3F3F5]"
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

                  {/* Card Metadata */}
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A0A0A8]">
                          {getCategoryLabel(product.category)}
                        </p>
                        {variants.length > 1 && (
                          <div className="flex items-center gap-1.5">
                            <span className="flex items-center gap-1">
                              {uniqueColors.slice(0, 4).map((clr) => (
                                <span
                                  key={clr.name}
                                  title={clr.name}
                                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                                  style={{ backgroundColor: clr.hex }}
                                />
                              ))}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A0A0A8]">
                              {variants.length} options
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-base font-medium text-[#F3F3F5] line-clamp-1 group-hover:text-[#8EAF20] transition-colors">
                        {product.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-2 pt-1">
                      <span className="text-sm font-semibold text-[#F3F3F5]">
                        {formatPrice(
                          hasDiscount ? discountedPrice : basePrice,
                          currency,
                        )}
                      </span>
                      {hasDiscount && (
                        <>
                          <span className="text-xs text-[#A0A0A8] line-through">
                            {formatPrice(basePrice, currency)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#8EAF20]">
                            ({discountPct}% OFF)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
