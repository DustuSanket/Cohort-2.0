import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import { useProductVariant } from "../hooks/useProductVariant.js";
import SellerShell from "../components/SellerShell.jsx";
import DraggableImageGrid from "../components/DraggableImageGrid.jsx";
import CustomAttributesEditor from "../components/CustomAttributesEditor.jsx";
import { extractProductItem, formatPrice } from "../utils/formatPrice.js";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];
const SIZE_PRESETS = ["FREE", "XS", "S", "M", "L", "XL", "XXL"];

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function normalizeCustomAttributes(raw) {
  if (!raw || typeof raw !== "object") return {};
  return { ...raw };
}

const VariantForm = ({
  mode,
  variant,
  product,
  existingColors,
  slug,
  loading,
  apiError,
  onAdd,
  onUpdate,
  onRemove,
  onDone,
}) => {
  const isEdit = mode === "edit" && Boolean(variant);

  const [formData, setFormData] = useState(() => ({
    variantSku: isEdit ? variant.sku || "" : "",
    sizeLabel: isEdit ? variant.size?.label || "FREE" : "FREE",
    sizeInches: isEdit ? String(variant.size?.inches ?? 0) : "0",
    colorName: isEdit ? variant.color?.name || "Standard" : "Standard",
    colorHex: isEdit ? variant.color?.hex || "#000000" : "#000000",
    basePrice: isEdit
      ? String(variant.price?.basePrice ?? "")
      : String(product.price?.basePrice ?? ""),
    discountedPrice: isEdit
      ? String(variant.price?.discountedPrice ?? "")
      : String(product.price?.discountedPrice ?? ""),
    priceCurrency: isEdit
      ? variant.price?.currency || "INR"
      : product.price?.currency || "INR",
    inStock: isEdit ? String(variant.stock?.inStock ?? 0) : "0",
    customAttributes: isEdit
      ? normalizeCustomAttributes(variant.customAttributes)
      : {},
  }));

  const [images, setImages] = useState(() =>
    isEdit
      ? (variant.images || []).map((img) => ({
          url: img.url,
          fileId: img.fileId,
          isNew: false,
        }))
      : [],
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

  const buildPayload = () => {
    const payload = new FormData();
    if (formData.variantSku.trim()) {
      payload.append("variantSku", formData.variantSku.trim().toUpperCase());
    }
    payload.append("sizeLabel", (formData.sizeLabel || "FREE").trim().toUpperCase());
    payload.append("sizeInches", formData.sizeInches || "0");
    payload.append("colorName", (formData.colorName || "Standard").trim());
    payload.append("colorHex", formData.colorHex || "#000000");
    payload.append("basePrice", formData.basePrice);
    payload.append("discountedPrice", formData.discountedPrice);
    payload.append("priceCurrency", formData.priceCurrency);
    payload.append("inStock", formData.inStock);
    payload.append(
      "customAttributes",
      JSON.stringify(formData.customAttributes || {}),
    );

    const existingImages = images
      .filter((img) => !img.isNew)
      .map((img) => ({ url: img.url, fileId: img.fileId }));

    if (isEdit) {
      payload.append("existingImages", JSON.stringify(existingImages));

      const imageOrder = images.map((img) =>
        img.isNew
          ? { type: "new", name: img.name }
          : { type: "existing", fileId: img.fileId },
      );
      payload.append("imageOrder", JSON.stringify(imageOrder));
    } else if (existingImages.length > 0) {
      payload.append("existingImages", JSON.stringify(existingImages));
    }

    images.forEach((img) => {
      if (img.isNew && img.file) {
        payload.append("images", img.file);
      }
    });

    return payload;
  };

  const validateForm = () => {
    if (
      formData.basePrice === "" ||
      formData.discountedPrice === "" ||
      Number(formData.basePrice) < 0 ||
      Number(formData.discountedPrice) < 0
    ) {
      setLocalError("Valid non-negative base and discounted prices are required.");
      return false;
    }
    if (Number(formData.inStock) < 0) {
      setLocalError("Stock quantity cannot be negative.");
      return false;
    }
    if (Number(formData.sizeInches) < 0) {
      setLocalError("Size inches cannot be negative.");
      return false;
    }
    setLocalError(null);
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validateForm()) return;

    if (isEdit) {
      setShowSaveModal(true);
      return;
    }

    const res = await onAdd(slug, buildPayload());
    if (res) {
      onDone?.("Variant added.");
    }
  };

  const handleConfirmSave = async () => {
    if (loading) return;
    const res = await onUpdate(slug, variant._id, buildPayload());
    setShowSaveModal(false);
    if (res) {
      onDone?.("Variant updated.");
    }
  };

  const handleConfirmRemove = async () => {
    if (loading || removeConfirmText !== "REMOVE VARIANT") return;
    const res = await onRemove(slug, variant._id);
    setShowRemoveModal(false);
    if (res) {
      onDone?.("Variant removed.");
    }
  };

  const activeError = localError || extractExactError(apiError);

  return (
    <div className="space-y-6">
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
        <div className="flex items-center justify-between border-b border-[#222226] pb-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
            {isEdit ? `Edit Variant — ${variant.sku}` : "Create New Variant"}
          </h2>
          {isEdit && (
            <span className="text-xs font-mono text-[#A0A0A8]">
              {variant.color?.name} / {variant.size?.label}
            </span>
          )}
        </div>

        {/* Existing Color Quick-Pick */}
        {existingColors.length > 0 && (
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              Use Existing Color
            </span>
            <div className="flex flex-wrap gap-2">
              {existingColors.map((clr) => {
                const selected =
                  formData.colorName.toLowerCase() === clr.name.toLowerCase() &&
                  formData.colorHex.toLowerCase() === clr.hex.toLowerCase();
                return (
                  <button
                    key={`${clr.name}-${clr.hex}`}
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      setFormData((prev) => ({
                        ...prev,
                        colorName: clr.name,
                        colorHex: clr.hex,
                      }));
                      if (!isEdit && clr.images?.length > 0) {
                        setImages((prev) => {
                          const hasNewUploads = prev.some((img) => img.isNew);
                          if (hasNewUploads) return prev;
                          return clr.images.map((img, i) => ({
                            id: img.fileId || img.url || `clr-${i}`,
                            url: img.url,
                            fileId: img.fileId,
                            isNew: false,
                          }));
                        });
                      }
                    }}
                    className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                        : "border-[#222226] bg-[#0B0B0C] text-[#F3F3F5] hover:border-[#8EAF20]/50"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/20"
                      style={{ backgroundColor: clr.hex }}
                    />
                    <span>{clr.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Color Name & Hex */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="variant-color-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Color Name
            </label>
            <input
              id="variant-color-name"
              name="colorName"
              type="text"
              value={formData.colorName}
              onChange={handleChange}
              placeholder="e.g. Obsidian Black"
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-color-hex"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Color Hex
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Pick color"
                value={formData.colorHex}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, colorHex: e.target.value }))
                }
                className="h-11 w-12 shrink-0 rounded border border-[#222226] bg-[#0B0B0C] p-1 cursor-pointer"
              />
              <input
                id="variant-color-hex"
                name="colorHex"
                type="text"
                value={formData.colorHex}
                onChange={handleChange}
                placeholder="#000000"
                className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm font-mono text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Size Label, Inches & Variant SKU */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="space-y-2">
            <label
              htmlFor="variant-size-label"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Size Label
            </label>
            <input
              id="variant-size-label"
              name="sizeLabel"
              type="text"
              value={formData.sizeLabel}
              onChange={handleChange}
              placeholder="FREE, S, M, L..."
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm uppercase text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SIZE_PRESETS.map((sz) => {
                const active =
                  (formData.sizeLabel || "").trim().toUpperCase() === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      setFormData((prev) => ({ ...prev, sizeLabel: sz }));
                    }}
                    className={`rounded border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      active
                        ? "border-[#8EAF20] bg-[#8EAF20]/15 text-[#8EAF20]"
                        : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:border-[#8EAF20]/40 hover:text-[#F3F3F5]"
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-size-inches"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Size (Inches)
            </label>
            <input
              id="variant-size-inches"
              name="sizeInches"
              type="number"
              min="0"
              step="0.5"
              value={formData.sizeInches}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-sku"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Variant SKU
            </label>
            <input
              id="variant-sku"
              name="variantSku"
              type="text"
              value={formData.variantSku}
              onChange={handleChange}
              placeholder="Auto if empty"
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm uppercase text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
            />
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
          <div className="space-y-2">
            <label
              htmlFor="variant-basePrice"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Base Price
            </label>
            <input
              id="variant-basePrice"
              name="basePrice"
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.basePrice}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-discountedPrice"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Discounted Price
            </label>
            <input
              id="variant-discountedPrice"
              name="discountedPrice"
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.discountedPrice}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-currency"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Currency
            </label>
            <select
              id="variant-currency"
              name="priceCurrency"
              value={formData.priceCurrency}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="variant-inStock"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              In Stock
            </label>
            <input
              id="variant-inStock"
              name="inStock"
              type="number"
              min="0"
              required
              value={formData.inStock}
              onChange={handleChange}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
            />
          </div>
        </div>

        {/* Custom Attributes */}
        <CustomAttributesEditor
          attributes={formData.customAttributes}
          onChange={(nextAttrs) =>
            setFormData((prev) => ({ ...prev, customAttributes: nextAttrs }))
          }
        />

        {/* Variant Images */}
        <DraggableImageGrid
          images={images}
          onChange={setImages}
          onError={setLocalError}
          inputId={isEdit ? `edit-variant-images-${variant._id}` : "new-variant-images"}
        />

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-[#222226]">
          {isEdit ? (
            <button
              type="button"
              onClick={() => {
                setRemoveConfirmText("");
                setShowRemoveModal(true);
              }}
              className="rounded border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-red-300 transition-colors cursor-pointer"
            >
              Remove Variant
            </button>
          ) : (
            <div />
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
          >
            {loading
              ? isEdit
                ? "Saving..."
                : "Adding..."
              : isEdit
                ? "Save Changes"
                : "Add Variant"}
          </button>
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
                Are you sure you want to update this variant?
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

      {/* Remove Variant Confirmation Modal */}
      {showRemoveModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
        >
          <div className="w-full max-w-md rounded border border-[#222226] bg-[#121215] p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-red-300">
                Remove Variant
              </h2>
              <p className="text-sm text-[#A0A0A8]">
                Type{" "}
                <span className="font-mono font-semibold text-[#F3F3F5]">
                  REMOVE VARIANT
                </span>{" "}
                to confirm deleting this variant.
              </p>
            </div>

            <input
              type="text"
              value={removeConfirmText}
              onChange={(e) => setRemoveConfirmText(e.target.value)}
              placeholder="Type REMOVE VARIANT"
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
                disabled={loading || removeConfirmText !== "REMOVE VARIANT"}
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

const SellerEditProductVariants = () => {
  const { slug } = useParams();
  const { handleGetSellerProductDetails } = useProduct();
  const {
    loading: variantLoading,
    error: variantError,
    handleAddVariant,
    handleUpdateVariant,
    handleRemoveVariant,
  } = useProductVariant();

  const { selectedProduct, loading: productLoading } = useSelector(
    (state) => state.product,
  );

  const [mode, setMode] = useState("new");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (slug) {
      handleGetSellerProductDetails(slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const product = useMemo(
    () => extractProductItem(selectedProduct),
    [selectedProduct],
  );

  const variants = useMemo(() => {
    const raw = product?.variants || [];
    const colorOrder = [];
    raw.forEach((v) => {
      const key = `${(v.color?.name || "Standard").toLowerCase()}::${(v.color?.hex || "#000000").toLowerCase()}`;
      if (!colorOrder.includes(key)) colorOrder.push(key);
    });
    return [...raw].sort((a, b) => {
      const keyA = `${(a.color?.name || "Standard").toLowerCase()}::${(a.color?.hex || "#000000").toLowerCase()}`;
      const keyB = `${(b.color?.name || "Standard").toLowerCase()}::${(b.color?.hex || "#000000").toLowerCase()}`;
      const colorDiff = colorOrder.indexOf(keyA) - colorOrder.indexOf(keyB);
      if (colorDiff !== 0) return colorDiff;
      const rankA = SIZE_PRESETS.indexOf((a.size?.label || "FREE").toUpperCase());
      const rankB = SIZE_PRESETS.indexOf((b.size?.label || "FREE").toUpperCase());
      return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB);
    });
  }, [product]);
  const hasMultipleVariants = variants.length > 1;

  const existingColors = useMemo(() => {
    const map = new Map();
    variants.forEach((v) => {
      const name = v.color?.name || "Standard";
      const hex = v.color?.hex || "#000000";
      const key = `${name.toLowerCase()}::${hex.toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, { name, hex, images: v.images || [] });
      } else if (
        map.get(key).images.length === 0 &&
        Array.isArray(v.images) &&
        v.images.length > 0
      ) {
        map.get(key).images = v.images;
      }
    });
    return Array.from(map.values());
  }, [variants]);

  const activeVariant = useMemo(() => {
    if (!hasMultipleVariants || mode !== "edit") return null;
    return variants.find((v) => v._id === selectedVariantId) || variants[0] || null;
  }, [hasMultipleVariants, mode, variants, selectedVariantId]);

  const handleDone = (msg) => {
    setStatusMessage(msg);
    setMode("new");
    setSelectedVariantId(null);
    if (slug) {
      handleGetSellerProductDetails(slug);
    }
  };

  return (
    <SellerShell
      title={product?.title ? `Variants — ${product.title}` : "Product Variants"}
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/seller/edit-product/${slug}`}
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Edit Product Details
          </Link>
          <Link
            to="/seller/inventory"
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
          >
            Inventory
          </Link>
        </div>
      }
    >
      {productLoading && !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading product variants...
        </div>
      ) : !product ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Product not found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Variant List + New Variant Trigger */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => {
                setStatusMessage(null);
                setMode("new");
                setSelectedVariantId(null);
              }}
              className={`w-full rounded px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                mode === "new"
                  ? "bg-[#8EAF20] text-[#0B0B0C]"
                  : "border border-[#222226] bg-[#121215] text-[#F3F3F5] hover:border-[#8EAF20]"
              }`}
            >
              + New Variant
            </button>

            {!hasMultipleVariants && (
              <div className="rounded border border-[#222226] bg-[#121215] p-4 space-y-2">
                <p className="text-xs text-[#A0A0A8]">
                  Single-variant products are edited directly in{" "}
                  <Link
                    to={`/seller/edit-product/${slug}`}
                    className="text-[#8EAF20] hover:underline"
                  >
                    Edit Product Details
                  </Link>
                  . Add another variant to edit or remove individual variants.
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              {variants.map((v) => {
                const isSelected =
                  hasMultipleVariants &&
                  mode === "edit" &&
                  activeVariant?._id === v._id;
                const sizeText =
                  v.size?.inches > 0
                    ? `${v.size?.label} (${v.size?.inches})`
                    : v.size?.label || "FREE";

                return (
                  <button
                    key={v._id || v.sku}
                    type="button"
                    disabled={!hasMultipleVariants}
                    onClick={() => {
                      if (!hasMultipleVariants) return;
                      setStatusMessage(null);
                      setMode("edit");
                      setSelectedVariantId(v._id);
                    }}
                    className={`w-full text-left rounded border p-4 space-y-2 transition-colors ${
                      !hasMultipleVariants
                        ? "border-[#222226] bg-[#121215] opacity-80 cursor-default"
                        : isSelected
                          ? "border-[#8EAF20] bg-[#8EAF20]/10 cursor-pointer"
                          : "border-[#222226] bg-[#121215] hover:border-[#8EAF20]/50 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/20"
                          style={{ backgroundColor: v.color?.hex || "#000000" }}
                        />
                        <span className="text-sm font-medium text-[#F3F3F5] truncate">
                          {v.color?.name || "Standard"} &bull; {sizeText}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-[#F3F3F5] shrink-0">
                        {formatPrice(
                          v.price?.discountedPrice ?? v.price?.basePrice,
                          v.price?.currency || "INR",
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#A0A0A8]">
                      <span className="font-mono truncate">{v.sku}</span>
                      <span>Stock: {v.stock?.inStock ?? 0}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Create or Edit Variant Form */}
          <div className="lg:col-span-8 space-y-4">
            {statusMessage && (
              <div
                role="status"
                className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-4 py-3 text-sm text-[#8EAF20]"
              >
                {statusMessage}
              </div>
            )}

            <VariantForm
              key={
                mode === "edit" && activeVariant
                  ? `edit-${activeVariant._id}`
                  : `new-${variants.length}`
              }
              mode={hasMultipleVariants && mode === "edit" ? "edit" : "new"}
              variant={activeVariant}
              product={product}
              existingColors={existingColors}
              slug={slug}
              loading={variantLoading}
              apiError={variantError}
              onAdd={handleAddVariant}
              onUpdate={handleUpdateVariant}
              onRemove={handleRemoveVariant}
              onDone={handleDone}
            />
          </div>
        </div>
      )}
    </SellerShell>
  );
};

export default SellerEditProductVariants;
