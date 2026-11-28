import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useCategory } from "../hooks/useCategory.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { extractCategoryList } from "../utils/categoryHelpers.js";

/**
 * TransferCategoryProducts — Moves all products from one category/subcategory
 * into another category/subcategory.
 */
const TransferCategoryProducts = () => {
  const { handleGetAllCategories, handleTransferCategoryProducts } =
    useCategory();
  const { categories, loading, error } = useSelector((state) => state.category);

  const [fromCategory, setFromCategory] = useState("");
  const [toCategory, setToCategory] = useState("");
  const [localError, setLocalError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryList = useMemo(
    () =>
      [...extractCategoryList(categories)].sort((a, b) =>
        (a.title || "").localeCompare(b.title || ""),
      ),
    [categories],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!fromCategory || !toCategory) {
      setLocalError("Please select both source and target categories.");
      return;
    }
    if (fromCategory === toCategory) {
      setLocalError("Source and target categories must be different.");
      return;
    }

    setLocalError(null);
    setSuccessMessage(null);

    const result = await handleTransferCategoryProducts({
      fromCategory,
      toCategory,
    });

    if (result && result.success === false) {
      setLocalError(result.message || "Unable to transfer products.");
      return;
    }

    if (result) {
      setSuccessMessage(result.message || "Products transferred successfully.");
      setFromCategory("");
      setToCategory("");
    }
  };

  const apiErrorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || null;
  const activeError = localError || apiErrorMessage;

  return (
    <SellerShell
      title="Transfer Products"
      action={
        <Link
          to="/seller/categories"
          className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
        >
          Back to Categories
        </Link>
      }
    >
      <div className="max-w-xl space-y-6">
        {activeError && (
          <div
            role="alert"
            className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {activeError}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-4 py-3 text-sm text-[#8EAF20]"
          >
            {successMessage}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded border border-[#222226] bg-[#121215] p-6 sm:p-8"
        >
          <div className="space-y-2">
            <label
              htmlFor="from-category"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              From Category
            </label>
            <select
              id="from-category"
              value={fromCategory}
              onChange={(e) => {
                setLocalError(null);
                setSuccessMessage(null);
                setFromCategory(e.target.value);
              }}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
            >
              <option value="">Select source category</option>
              {categoryList.map((cat) => (
                <option key={cat._id || cat.slug} value={cat._id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="to-category"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              To Category
            </label>
            <select
              id="to-category"
              value={toCategory}
              onChange={(e) => {
                setLocalError(null);
                setSuccessMessage(null);
                setToCategory(e.target.value);
              }}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
            >
              <option value="">Select target category</option>
              {categoryList
                .filter((cat) => cat._id !== fromCategory)
                .map((cat) => (
                  <option key={cat._id || cat.slug} value={cat._id}>
                    {cat.title}
                  </option>
                ))}
            </select>
          </div>

          <div className="pt-2 border-t border-[#222226] flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              {loading ? "Transferring..." : "Transfer Products"}
            </button>
          </div>
        </form>
      </div>
    </SellerShell>
  );
};

export default TransferCategoryProducts;
