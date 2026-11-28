import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useCategory } from "../hooks/useCategory.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { extractCategoryList } from "../utils/categoryHelpers.js";

/**
 * CreateCategory — Minimal form for creating a Parent Category or Subcategory.
 * `slug` and `createdBy` are handled automatically by the server.
 * Supports `?returnTo=/seller/create-product` to return to CreateProduct after saving.
 */
const CreateCategory = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("returnTo");

  const { handleCreateNewCategory, handleGetAllCategories } = useCategory();
  const { categories, loading, error } = useSelector((state) => state.category);

  const [title, setTitle] = useState("");
  const [categoryType, setCategoryType] = useState("parent");
  const [parentCategory, setParentCategory] = useState("");
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryList = useMemo(
    () => extractCategoryList(categories),
    [categories],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setLocalError("Category title is required.");
      return;
    }
    if (categoryType === "sub" && !parentCategory) {
      setLocalError("Please select a parent category.");
      return;
    }

    setLocalError(null);
    const success = await handleCreateNewCategory({
      title: trimmedTitle,
      parentCategory: categoryType === "sub" ? parentCategory : null,
    });

    if (success) {
      if (returnTo) {
        const separator = returnTo.includes("?") ? "&" : "?";
        navigate(
          `${returnTo}${separator}createdCategory=${encodeURIComponent(trimmedTitle)}`,
          { replace: true },
        );
      } else {
        navigate("/seller/categories/my");
      }
    }
  };

  const apiErrorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || null;
  const activeError = localError || apiErrorMessage;

  return (
    <SellerShell
      title="Create Category"
      action={
        <Link
          to={returnTo || "/seller/categories"}
          className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
        >
          Back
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

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded border border-[#222226] bg-[#121215] p-6 sm:p-8"
        >
          {/* Category Title */}
          <div className="space-y-2">
            <label
              htmlFor="category-title"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Title
            </label>
            <input
              id="category-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setLocalError(null);
                setTitle(e.target.value);
              }}
              placeholder="e.g. Oversized Tees"
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          {/* Parent vs Subcategory Selector */}
          <div className="space-y-3">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              Category Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setCategoryType("parent");
                  setParentCategory("");
                }}
                className={`rounded border px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  categoryType === "parent"
                    ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                    : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                Parent Category
              </button>

              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setCategoryType("sub");
                }}
                className={`rounded border px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  categoryType === "sub"
                    ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                    : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                Subcategory
              </button>
            </div>
          </div>

          {/* Parent Category Dropdown (only when Subcategory selected) */}
          {categoryType === "sub" && (
            <div className="space-y-2">
              <label
                htmlFor="parent-category"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Parent Category
              </label>
              <select
                id="parent-category"
                value={parentCategory}
                onChange={(e) => {
                  setLocalError(null);
                  setParentCategory(e.target.value);
                }}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
              >
                <option value="">Select parent category</option>
                {categoryList.map((cat) => (
                  <option key={cat._id || cat.slug} value={cat._id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Submit */}
          <div className="pt-2 border-t border-[#222226] flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              {loading ? "Creating..." : "Create Category"}
            </button>
          </div>
        </form>
      </div>
    </SellerShell>
  );
};

export default CreateCategory;
