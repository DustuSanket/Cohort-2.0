import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useCategory } from "../../category/hooks/useCategory.js";
import SellerShell from "../components/SellerShell.jsx";
import DraggableImageGrid from "../components/DraggableImageGrid.jsx";
import DescriptionEditor from "../components/DescriptionEditor.jsx";
import { extractProductItem } from "../utils/formatPrice.js";
import { extractCategoryList } from "../../category/utils/categoryHelpers.js";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

const EditProductForm = ({
  product,
  slug,
  categoryOptions,
  loading,
  apiError,
  onUpdate,
  onRemove,
}) => {
  const navigate = useNavigate();

  const initialCategoryValue =
    typeof product.category === "string"
      ? product.category
      : product.category?._id || product.category?.title || "";

  const [formData, setFormData] = useState({
    title: product.title || "",
    description: product.description || "",
    category: initialCategoryValue,
    sku: product.sku || "",
    basePrice: product.price?.basePrice ?? "",
    discountedPrice: product.price?.discountedPrice ?? "",
    priceCurrency: product.price?.currency || "INR",
    inStock: product.stock?.inStock ?? 0,
    status: product.status || "unlisted",
  });

  const [images, setImages] = useState(() =>
    (product.images || []).map((img) => ({
      url: img.url,
      fileId: img.fileId,
      isNew: false,
    })),
  );

  const [localError, setLocalError] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [removeConfirmText, setRemoveConfirmText] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalError(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRequestSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setLocalError("Product title is required.");
      return;
    }
    if (!formData.description.trim()) {
      setLocalError("Product description is required.");
      return;
    }
    if (!formData.category) {
      setLocalError("Category is required.");
      return;
    }
    if (images.length < 1) {
      setLocalError("At least one product image is required.");
      return;
    }
    if (
      Number(formData.basePrice) < 0 ||
      Number(formData.discountedPrice) < 0
    ) {
      setLocalError("Prices cannot be negative.");
      return;
    }
    if (Number(formData.inStock) < 0) {
      setLocalError("Stock quantity cannot be negative.");
      return;
    }
    setLocalError(null);
    setShowSaveModal(true);
  };

  const handleConfirmSave = async () => {
    if (loading) return;
    const payload = new FormData();
    payload.append("title", formData.title.trim());
    payload.append("description", formData.description.trim());
    payload.append("category", formData.category);
    if (formData.sku.trim()) {
      payload.append("sku", formData.sku.trim());
    }
    payload.append("basePrice", formData.basePrice);
    payload.append("discountedPrice", formData.discountedPrice);
    payload.append("priceCurrency", formData.priceCurrency);
    payload.append("inStock", formData.inStock);
    payload.append("status", formData.status);

    const existingImages = images
      .filter((img) => !img.isNew)
      .map((img) => ({ url: img.url, fileId: img.fileId }));
    payload.append("existingImages", JSON.stringify(existingImages));

    const imageOrder = images.map((img) =>
      img.isNew
        ? { type: "new", name: img.name }
        : { type: "existing", fileId: img.fileId },
    );
    payload.append("imageOrder", JSON.stringify(imageOrder));

    images.forEach((img) => {
      if (img.isNew && img.file) {
        payload.append("images", img.file);
      }
    });

    const updated = await onUpdate(slug, payload);
    setShowSaveModal(false);
    if (updated) {
      navigate("/seller/inventory");
    }
  };

  const handleConfirmRemove = async () => {
    if (loading || removeConfirmText !== "REMOVE") return;
    const removed = await onRemove(slug);
    setShowRemoveModal(false);
    if (removed) {
      navigate("/seller/inventory");
    }
  };

  const activeError = localError || extractExactError(apiError);

  return (
    <div className="max-w-3xl space-y-8">
      {activeError && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {activeError}
        </div>
      )}

      <form onSubmit={handleRequestSave} className="space-y-8">
        <div className="space-y-6 rounded border border-[#222226] bg-[#121215] p-6 sm:p-8">
          {/* Title */}
          <div className="space-y-2">
            <label
              htmlFor="edit-title"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Title
            </label>
            <input
              id="edit-title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          {/* Description */}
          <DescriptionEditor
            id="edit-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          {/* Category + SKU */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="edit-category"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Category
              </label>
              <select
                id="edit-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
              >
                <option value="">Select a category</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="edit-sku"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                SKU
              </label>
              <input
                id="edit-sku"
                name="sku"
                type="text"
                value={formData.sku}
                onChange={handleChange}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm uppercase text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
              />
            </div>
          </div>

          {/* Images with drag-to-reorder */}
          <DraggableImageGrid
            images={images}
            onChange={setImages}
            onError={setLocalError}
            inputId="edit-product-images"
          />

          {/* Pricing Row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 pt-2">
            <div className="space-y-2">
              <label
                htmlFor="edit-basePrice"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Base Price
              </label>
              <input
                id="edit-basePrice"
                name="basePrice"
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.basePrice}
                onChange={handleChange}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="edit-discountedPrice"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Discounted Price
              </label>
              <input
                id="edit-discountedPrice"
                name="discountedPrice"
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.discountedPrice}
                onChange={handleChange}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="edit-currency"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Currency
              </label>
              <select
                id="edit-currency"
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
                htmlFor="edit-inStock"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                In Stock Quantity
              </label>
              <input
                id="edit-inStock"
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
                htmlFor="edit-status"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Listing Status
              </label>
              <select
                id="edit-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
              >
                <option value="unlisted">Unlisted</option>
                <option value="listed">Listed</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-6 border-t border-[#222226]">
            <button
              type="button"
              onClick={() => {
                setRemoveConfirmText("");
                setShowRemoveModal(true);
              }}
              className="rounded border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-red-300 transition-colors cursor-pointer"
            >
              Remove Product
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>

      {/* Save Changes Confirmation Modal */}
      {showSaveModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
        >
          <div className="w-full max-w-md rounded border border-[#222226] bg-[#121215] p-6 space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-[#F3F3F5]">
                Save changes?
              </h2>
              <p className="text-sm text-[#A0A0A8]">
                Are you sure you want to save these updates to your product?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmSave}
                className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] cursor-pointer"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Product Confirmation Modal */}
      {showRemoveModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
        >
          <div className="w-full max-w-md rounded border border-[#222226] bg-[#121215] p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-red-300">
                Remove Product
              </h2>
              <p className="text-sm text-[#A0A0A8]">
                Type{" "}
                <span className="font-mono font-semibold text-[#F3F3F5]">
                  REMOVE
                </span>{" "}
                to confirm deleting this product from your catalog.
              </p>
            </div>

            <input
              type="text"
              value={removeConfirmText}
              onChange={(e) => setRemoveConfirmText(e.target.value)}
              placeholder="Type REMOVE"
              autoFocus
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-red-400 focus:outline-none"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRemoveModal(false)}
                className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading || removeConfirmText !== "REMOVE"}
                onClick={handleConfirmRemove}
                className="rounded bg-red-500 hover:bg-red-400 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] cursor-pointer"
              >
                {loading ? "Removing..." : "Done"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const EditProductDetails = () => {
  const { slug } = useParams();
  const {
    handleGetSellerProductDetails,
    handleUpdateProductDetails,
    handleRemoveProduct,
  } = useProduct();
  const { handleGetAllCategories } = useCategory();

  const { selectedProduct, loading, error } = useSelector(
    (state) => state.product,
  );
  const { categories } = useSelector((state) => state.category);

  useEffect(() => {
    if (slug) {
      handleGetSellerProductDetails(slug);
    }
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const product = useMemo(
    () => extractProductItem(selectedProduct),
    [selectedProduct],
  );

  const categoryOptions = useMemo(
    () =>
      extractCategoryList(categories).map((cat) => ({
        value: cat._id || cat.title,
        label: cat.title,
      })),
    [categories],
  );

  return (
    <SellerShell
      title="Edit Product"
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/seller/edit-product/${slug}/variants`}
            className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            + Add / Manage Variants
          </Link>
          <Link
            to="/seller/inventory"
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Back to Inventory
          </Link>
        </div>
      }
    >
      {loading && !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading product...
        </div>
      ) : !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          {extractExactError(error) || "Product not found."}
        </div>
      ) : (
        <EditProductForm
          key={product._id || product.slug}
          product={product}
          slug={slug}
          categoryOptions={categoryOptions}
          loading={loading}
          apiError={error}
          onUpdate={handleUpdateProductDetails}
          onRemove={handleRemoveProduct}
        />
      )}
    </SellerShell>
  );
};

export default EditProductDetails;
