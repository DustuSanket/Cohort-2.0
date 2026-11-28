import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useCategory } from "../hooks/useCategory.js";
import { useProduct } from "../../product/hooks/useProduct.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { extractProductList } from "../../product/utils/formatPrice.js";
import {
  extractCategoryList,
  sortCategories,
} from "../utils/categoryHelpers.js";

/**
 * SellerCategories — Shows categories created by the logged-in seller.
 * Mirrors ViewAllCategories with All | My Categories tabs and A->Z / product count sorting.
 */
const SellerCategories = () => {
  const { handleGetSellerCategories } = useCategory();
  const { handleGetSellerInventory } = useProduct();

  const { sellerCategories, loading, error } = useSelector(
    (state) => state.category,
  );
  const { sellerInventory } = useSelector((state) => state.product);

  const [sortBy, setSortBy] = useState("az");

  useEffect(() => {
    handleGetSellerCategories();
    handleGetSellerInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inventory = useMemo(
    () => extractProductList(sellerInventory),
    [sellerInventory],
  );
  const categoryList = useMemo(
    () => extractCategoryList(sellerCategories),
    [sellerCategories],
  );
  const sortedCategories = useMemo(
    () => sortCategories(categoryList, inventory, sortBy),
    [categoryList, inventory, sortBy],
  );

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || null;

  return (
    <SellerShell
      title="Categories"
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/seller/categories/transfer"
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Transfer Products
          </Link>
          <Link
            to="/seller/categories/new"
            className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            + Create Category
          </Link>
        </div>
      }
    >
      {/* Tabs & Sort Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded border border-[#222226] bg-[#121215] p-1 self-start">
          <Link
            to="/seller/categories"
            className="rounded px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
          >
            All
          </Link>
          <Link
            to="/seller/categories/my"
            className="rounded bg-[#8EAF20] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
          >
            My Categories
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="seller-cat-sort"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Sort
          </label>
          <select
            id="seller-cat-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
          >
            <option value="az">Name: A &rarr; Z</option>
            <option value="max-min">Products: Max &rarr; Min</option>
            <option value="min-max">Products: Min &rarr; Max</option>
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

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-16 rounded border border-[#222226] bg-[#121215] animate-pulse"
            />
          ))}
        </div>
      ) : sortedCategories.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-6 py-16 text-center space-y-4">
          <p className="text-sm text-[#A0A0A8]">
            You haven&apos;t created any categories yet.
          </p>
          <Link
            to="/seller/categories/new"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Create Category
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedCategories.map((cat) => (
            <Link
              key={cat._id || cat.slug || cat.title}
              to={`/seller/inventory?category=${encodeURIComponent(
                cat.slug || cat._id || cat.title,
              )}`}
              className="group flex items-center gap-4 rounded border border-[#222226] bg-[#121215] px-5 py-4 transition-colors hover:border-[#8EAF20]/70 hover:bg-[#18181C]"
            >
              {cat.productCount > 0 && (
                <span className="flex h-7 min-w-7 items-center justify-center rounded bg-[#8EAF20]/15 border border-[#8EAF20]/40 px-2 text-xs font-semibold text-[#8EAF20]">
                  {cat.productCount}
                </span>
              )}
              <span className="text-sm font-medium text-[#F3F3F5] group-hover:text-[#8EAF20] transition-colors truncate">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      )}
    </SellerShell>
  );
};

export default SellerCategories;
