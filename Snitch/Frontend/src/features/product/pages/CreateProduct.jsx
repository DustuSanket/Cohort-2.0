import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useCategory } from "../../category/hooks/useCategory.js";
import SellerShell from "../components/SellerShell.jsx";
import DraggableImageGrid from "../components/DraggableImageGrid.jsx";
import DescriptionEditor from "../components/DescriptionEditor.jsx";
import { extractCategoryList } from "../../category/utils/categoryHelpers.js";

const DEFAULT_CATEGORIES = [
  "Outerwear",
  "Shirts & Overshirts",
  "Trousers",
  "Knitwear",
  "Accessories",
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];
const DRAFT_STORAGE_KEY = "snitch_create_product_draft";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * Two-step CreateProduct form for Snitch sellers.
 * Step 1: Title, Description, Category (with redirect to CreateCategory & auto-return),
 *         Optional SKU, Draggable Images (1 min - 7 max, 5MB max each, 1st = MAIN).
 * Step 2: Base Price, Discounted Price, Currency, In Stock, Status (unlisted/listed).
 */
const CreateProduct = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const createdCategoryParam = searchParams.get("createdCategory");

  const { handleCreateProduct } = useProduct();
  const { handleGetAllCategories } = useCategory();

  const { loading, error } = useSelector((state) => state.product);
  const { categories: backendCategories } = useSelector(
    (state) => state.category,
  );

  const [initialDraft] = useState(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [step, setStep] = useState(initialDraft?.step || 1);
  const [stepError, setStepError] = useState(null);

  const [formData, setFormData] = useState(() => ({
    title: initialDraft?.title || "",
    description: initialDraft?.description || "",
    category: initialDraft?.category || "",
    sku: initialDraft?.sku || "",
    images: [],
    basePrice: initialDraft?.basePrice || "",
    discountedPrice: initialDraft?.discountedPrice || "",
    priceCurrency: initialDraft?.priceCurrency || "INR",
    inStock: initialDraft?.inStock || "0",
    status: initialDraft?.status || "unlisted",
  }));

  useEffect(() => {
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryOptions = useMemo(() => {
    const apiList = extractCategoryList(backendCategories);
    if (apiList.length > 0) {
      return apiList.map((cat) => ({
        value: cat._id || cat.title,
        label: cat.title,
      }));
    }
    return DEFAULT_CATEGORIES.map((title) => ({
      value: title,
      label: title,
    }));
  }, [backendCategories]);

  const matchedCreatedCategory = useMemo(() => {
    if (!createdCategoryParam) return "";
    const matched = categoryOptions.find(
      (opt) =>
        opt.label.toLowerCase() === createdCategoryParam.toLowerCase() ||
        opt.value === createdCategoryParam,
    );
    return matched ? matched.value : createdCategoryParam;
  }, [createdCategoryParam, categoryOptions]);

  const effectiveCategory = formData.category || matchedCreatedCategory;

  useEffect(() => {
    if (!createdCategoryParam) return;
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, [createdCategoryParam]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStepError(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategorySelect = (e) => {
    const val = e.target.value;
    setStepError(null);
    if (val === "__create_new__") {
      try {
        sessionStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            title: formData.title,
            description: formData.description,
            category: formData.category,
            sku: formData.sku,
            basePrice: formData.basePrice,
            discountedPrice: formData.discountedPrice,
            priceCurrency: formData.priceCurrency,
            inStock: formData.inStock,
            status: formData.status,
            step,
          }),
        );
      } catch {
        // ignore storage errors
      }
      navigate("/seller/categories/new?returnTo=/seller/create-product");
      return;
    }
    setFormData((prev) => ({ ...prev, category: val }));
  };

  const handleNextStep = () => {
    if (!formData.title.trim()) {
      setStepError("Product title is required.");
      return;
    }
    if (!formData.description.trim()) {
      setStepError("Product description is required.");
      return;
    }
    if (!effectiveCategory.trim()) {
      setStepError("Please select or create a category.");
      return;
    }
    if (formData.images.length < 1) {
      setStepError("At least one product image is required (max 7).");
      return;
    }
    setStepError(null);
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (Number(formData.basePrice) < 0 || Number(formData.discountedPrice) < 0) {
      setStepError("Prices cannot be negative.");
      return;
    }
    if (Number(formData.inStock) < 0) {
      setStepError("Stock quantity cannot be negative.");
      return;
    }

    setStepError(null);
    const payload = new FormData();
    payload.append("title", formData.title.trim());
    payload.append("description", formData.description.trim());
    payload.append("category", effectiveCategory);
    if (formData.sku.trim()) {
      payload.append("sku", formData.sku.trim());
    }
    payload.append("basePrice", formData.basePrice);
    payload.append("discountedPrice", formData.discountedPrice);
    payload.append("priceCurrency", formData.priceCurrency);
    payload.append("inStock", formData.inStock);
    payload.append("status", formData.status);

    formData.images.forEach((img) => {
      if (img.file) {
        payload.append("images", img.file);
      }
    });

    const created = await handleCreateProduct(payload);
    if (created) {
      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      navigate("/seller/inventory");
    }
  };

  const activeError = stepError || extractExactError(error);

  return (
    <SellerShell
      title="Create Product"
      subtitle="Add a new garment to your Snitch storefront."
    >
      <div className="max-w-3xl space-y-8">
        {/* Minimal Step Indicator */}
        <div className="flex items-center gap-4 border border-[#222226] bg-[#121215] p-4 rounded">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                step === 1
                  ? "bg-[#8EAF20] text-[#0B0B0C]"
                  : "bg-[#8EAF20]/20 text-[#8EAF20]"
              }`}
            >
              1
            </span>
            <span
              className={`text-xs font-semibold uppercase tracking-[0.12em] ${
                step === 1 ? "text-[#F3F3F5]" : "text-[#A0A0A8]"
              }`}
            >
              Basics &amp; Media
            </span>
          </div>

          <div className="h-px flex-1 bg-[#222226]" />

          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                step === 2
                  ? "bg-[#8EAF20] text-[#0B0B0C]"
                  : "bg-[#18181C] text-[#A0A0A8] border border-[#222226]"
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold uppercase tracking-[0.12em] ${
                step === 2 ? "text-[#F3F3F5]" : "text-[#A0A0A8]"
              }`}
            >
              Pricing &amp; Stock
            </span>
          </div>
        </div>

        {activeError && (
          <div
            role="alert"
            className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {activeError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {step === 1 ? (
            <div className="space-y-6 rounded border border-[#222226] bg-[#121215] p-6 sm:p-8">
              {/* Title */}
              <div className="space-y-2">
                <label
                  htmlFor="title"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Title
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Structured Charcoal Wool Trench"
                  className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
                />
              </div>

              {/* Description */}
              <DescriptionEditor
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />

              {/* Category + Optional SKU */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="category"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={effectiveCategory}
                    onChange={handleCategorySelect}
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
                  >
                    <option value="">Select a category</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                    <option value="__create_new__">+ Create new category</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="sku"
                      className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                    >
                      SKU
                    </label>
                    <span className="text-[11px] text-[#A0A0A8]/70">
                      Optional — auto-generated if empty
                    </span>
                  </div>
                  <input
                    id="sku"
                    name="sku"
                    type="text"
                    value={formData.sku}
                    onChange={handleChange}
                    placeholder="PRD-STR-1042"
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm uppercase text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
                  />
                </div>
              </div>

              {/* Draggable Images (1 min - 7 max, 5MB max each, 1st = MAIN) */}
              <DraggableImageGrid
                images={formData.images}
                onChange={(nextImages) =>
                  setFormData((prev) => ({ ...prev, images: nextImages }))
                }
                onError={setStepError}
                inputId="create-product-images"
              />

              {/* Next Button */}
              <div className="flex justify-end pt-4 border-t border-[#222226]">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  Next: Pricing &amp; Stock &rarr;
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 rounded border border-[#222226] bg-[#121215] p-6 sm:p-8">
              {/* Pricing Row */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="space-y-2">
                  <label
                    htmlFor="basePrice"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    Base Price
                  </label>
                  <input
                    id="basePrice"
                    name="basePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.basePrice}
                    onChange={handleChange}
                    placeholder="4999"
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="discountedPrice"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    Discounted Price
                  </label>
                  <input
                    id="discountedPrice"
                    name="discountedPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.discountedPrice}
                    onChange={handleChange}
                    placeholder="3999"
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="priceCurrency"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    Currency
                  </label>
                  <select
                    id="priceCurrency"
                    name="priceCurrency"
                    value={formData.priceCurrency}
                    onChange={handleChange}
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stock & Status */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="inStock"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    In Stock Quantity
                  </label>
                  <input
                    id="inStock"
                    name="inStock"
                    type="number"
                    min="0"
                    required
                    value={formData.inStock}
                    onChange={handleChange}
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="status"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                  >
                    Listing Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
                  >
                    <option value="unlisted">Unlisted (Draft)</option>
                    <option value="listed">Listed (Live on Storefront)</option>
                  </select>
                </div>
              </div>

              {/* Navigation & Submit */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-[#222226]">
                <button
                  type="button"
                  onClick={() => {
                    setStepError(null);
                    setStep(1);
                  }}
                  className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors cursor-pointer"
                >
                  &larr; Back to Basics
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  {loading ? "Saving Product..." : "Save Product"}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </SellerShell>
  );
};

export default CreateProduct;
