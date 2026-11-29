import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useCategory } from "../../category/hooks/useCategory.js";
import StorefrontNavbar from "../components/StorefrontNavbar.jsx";
import editorialImage from "../../../assets/snitch-editorial.jpg";
import {
  extractProductList,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";
import { extractCategoryList } from "../../category/utils/categoryHelpers.js";

const PREFERRED_CATEGORY_ORDER = [
  "topwear",
  "bottomwear",
  "outerwear",
  "shirts & overshirts",
  "shirts",
  "t-shirts",
  "trousers",
  "denim",
  "knitwear",
  "hoodies & sweatshirts",
  "footwear",
  "accessories",
];

/**
 * Clothing Storefront Home page for Snitch.
 * Features an editorial hero banner, category strip, search/sort controls,
 * responsive 3:4 apparel product grid, and minimal footer—using flat dark
 * obsidian surfaces and zero gradients.
 */
const Home = () => {
  const { handleGetAllProducts } = useProduct();
  const { handleGetAllCategories } = useCategory();
  const { products, loading, error } = useSelector((state) => state.product);
  const { categories: backendCategories } = useSelector(
    (state) => state.category,
  );
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;
  const isSeller = currentUser?.role === "Seller";

  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    () => categoryFromUrl || "All",
  );
  const [sortBy, setSortBy] = useState("newest");

  const activeCategory = categoryFromUrl || selectedCategory;

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    if (cat === "All") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  useEffect(() => {
    handleGetAllProducts();
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productList = useMemo(() => extractProductList(products), [products]);

  const categories = useMemo(() => {
    const unique = new Set();
    extractCategoryList(backendCategories).forEach((cat) => {
      if (cat?.title) unique.add(cat.title);
    });
    productList.forEach((item) => {
      const label = getCategoryLabel(item.category);
      if (label && label !== "Uncategorized") unique.add(label);
    });

    const sorted = Array.from(unique).sort((a, b) => {
      const idxA = PREFERRED_CATEGORY_ORDER.indexOf(a.toLowerCase());
      const idxB = PREFERRED_CATEGORY_ORDER.indexOf(b.toLowerCase());
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return ["All", ...sorted];
  }, [backendCategories, productList]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = productList.filter((item) => {
      const matchesCategory =
        activeCategory === "All" ||
        getCategoryLabel(item.category).toLowerCase() ===
          activeCategory.toLowerCase();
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
      : error?.message || error?.error || null;

  const scrollToCatalog = () => {
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      <StorefrontNavbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Mobile Search Bar */}
      <div className="md:hidden border-b border-[#222226] bg-[#0B0B0C] px-6 py-3">
        <label htmlFor="mobile-storefront-search" className="sr-only">
          Search clothing
        </label>
        <input
          id="mobile-storefront-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tees, jackets, trousers, SKU..."
          className="w-full rounded border border-[#222226] bg-[#121215] px-4 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/55 focus:border-[#8EAF20] focus:outline-none"
        />
      </div>

      {/* Storefront Hero Banner (Flat, Zero Gradients) */}
      <section className="border-b border-[#222226] bg-[#121215]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col justify-center px-6 py-14 sm:px-10 sm:py-20 lg:px-16 lg:py-24 space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8EAF20]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
              <span>Season 04 // Now Live</span>
            </div>

            <h1
              className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight leading-[1.06] text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Everyday Streetwear. Elevated Form.
            </h1>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#A0A0A8]">
              Discover heavyweight essentials, structured outerwear, and limited
              apparel capsules crafted by independent designers on Snitch.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
              >
                Shop New Drops
              </button>
              {isSeller && (
                <Link
                  to="/seller/dashboard"
                  className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
                >
                  Seller Studio
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[320px] sm:min-h-[400px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[#222226] bg-[#0B0B0C] overflow-hidden">
            <img
              src={editorialImage}
              alt="Snitch Season 04 Lookbook"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded border border-[#222226] bg-[#0B0B0C]/90 px-4 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
                Lookbook 04
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8EAF20]">
                Free Express Shipping
              </span>
            </div>
          </div>
        </div>
      </section>

      <main
        id="catalog-section"
        className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-16"
      >
        {/* Shop by Category Strip */}
        <section className="mb-12 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A0A0A8]">
              Shop by Category
            </h2>
            {activeCategory !== "All" && (
              <button
                type="button"
                onClick={() => handleSelectCategory("All")}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const active =
                activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectCategory(cat)}
                  className={`shrink-0 rounded border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    active
                      ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                      : "border-[#222226] bg-[#121215] text-[#F3F3F5] hover:border-[#8EAF20]/50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Catalog Toolbar */}
        <section className="mb-8 flex flex-col gap-4 border-b border-[#222226] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-3">
            <h2
              className="text-2xl font-bold tracking-tight text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {activeCategory === "All" ? "All Products" : activeCategory}
            </h2>
            <span className="text-xs font-medium text-[#A0A0A8]">
              ({filteredAndSortedProducts.length}{" "}
              {filteredAndSortedProducts.length === 1 ? "style" : "styles"})
            </span>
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
              <option value="newest">Featured / Newest</option>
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
            className="mb-10 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            <p className="text-sm text-[#A0A0A8] max-w-md mx-auto">
              {searchQuery || activeCategory !== "All"
                ? "Try clearing your search or choosing another clothing category."
                : "Products listed by sellers will appear here."}
            </p>
            {(searchQuery || activeCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleSelectCategory("All");
                }}
                className="inline-flex rounded border border-[#222226] bg-[#18181C] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] hover:border-[#8EAF20] transition-colors cursor-pointer"
              >
                Show All Products
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
              const inStock = product.stock?.inStock ?? 0;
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

      {/* Minimal Storefront Footer */}
      <footer className="border-t border-[#222226] bg-[#121215]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
          <div className="space-y-1">
            <p
              className="text-sm font-bold tracking-[0.2em] uppercase text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Snitch
            </p>
            <p className="text-xs text-[#A0A0A8]">
              Minimalist clothing &amp; independent designer drops.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8]">
            <Link to="/" className="hover:text-[#F3F3F5] transition-colors">
              Storefront
            </Link>
            {isSeller && (
              <Link
                to="/seller/dashboard"
                className="hover:text-[#F3F3F5] transition-colors"
              >
                Seller Studio
              </Link>
            )}
            <Link to="/login" className="hover:text-[#F3F3F5] transition-colors">
              Sign In
            </Link>
            <Link
              to="/register"
              className="hover:text-[#F3F3F5] transition-colors"
            >
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
