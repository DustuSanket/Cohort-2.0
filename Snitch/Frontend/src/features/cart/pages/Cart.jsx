import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../../product/utils/formatPrice.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function formatSizeText(size) {
  const label = size?.label || "FREE";
  const inches = Number(size?.inches || 0);
  return inches > 0 ? `${label} (${inches})` : label;
}

const CartItemRow = ({
  item,
  updatingItemId,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  const [qtyInput, setQtyInput] = useState(String(item.quantity));
  const [prevQuantity, setPrevQuantity] = useState(item.quantity);

  if (item.quantity !== prevQuantity) {
    setPrevQuantity(item.quantity);
    setQtyInput(String(item.quantity));
  }

  const isUpdating = updatingItemId === item._id;
  const isUnavailable = Boolean(item.unavailable);

  const inStock = item.variant?.stock?.inStock ?? 0;
  const reserved = item.variant?.stock?.reserved || 0;
  const maxAvailable = Math.max(0, inStock - reserved);
  const atStockCap = item.quantity >= maxAvailable;

  const thumbUrl =
    item.variant?.images?.[0]?.url || item.product?.images?.[0]?.url || "";

  const liveCurrency =
    item.livePrice?.currency || item.snapshotPrice?.currency || "INR";
  const liveDiscounted = item.livePrice?.discountedPrice ?? 0;
  const liveBase = item.livePrice?.basePrice ?? liveDiscounted;
  const snapshotDiscounted = item.snapshotPrice?.discountedPrice ?? liveDiscounted;

  const handleDecrement = () => {
    if (isUpdating || isUnavailable) return;
    if (item.quantity <= 1) {
      onRemoveItem(item._id);
    } else {
      onUpdateQuantity(item._id, { quantity: item.quantity - 1 });
    }
  };

  const handleIncrement = () => {
    if (isUpdating || isUnavailable || atStockCap) return;
    onUpdateQuantity(item._id, { quantity: item.quantity + 1 });
  };

  const commitCustomQuantity = () => {
    if (isUpdating || isUnavailable) return;
    const parsed = parseInt(qtyInput, 10);
    if (Number.isNaN(parsed)) {
      setQtyInput(String(item.quantity));
      return;
    }
    if (parsed <= 0) {
      onRemoveItem(item._id);
      return;
    }
    const clamped = maxAvailable > 0 ? Math.min(parsed, maxAvailable) : parsed;
    if (clamped === item.quantity) {
      setQtyInput(String(item.quantity));
      return;
    }
    setQtyInput(String(clamped));
    onUpdateQuantity(item._id, { quantity: clamped });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <div
      className={`flex flex-col sm:flex-row gap-5 rounded border border-[#222226] bg-[#121215] p-5 transition-opacity ${
        isUnavailable ? "opacity-55" : ""
      }`}
    >
      {/* Thumbnail with Variant -> Product Image Fallback */}
      <Link
        to={`/product/${item.product?.slug || ""}`}
        className="h-32 w-24 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#18181C]"
      >
        {thumbUrl ? (
          <img
            src={getOptimizedImageUrl(thumbUrl, 240)}
            alt={item.product?.title || "Product"}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-[#A0A0A8]">
            No Image
          </div>
        )}
      </Link>

      {/* Item Info */}
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5">
            <Link
              to={`/product/${item.product?.slug || ""}`}
              className="text-base font-medium text-[#F3F3F5] hover:text-[#8EAF20] transition-colors"
            >
              {item.product?.title || "Product"}
            </Link>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#A0A0A8]">
              {item.variant?.color && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{
                      backgroundColor: item.variant.color.hex || "#000000",
                    }}
                  />
                  <span>{item.variant.color.name || "Standard"}</span>
                </span>
              )}
              <span>&bull;</span>
              <span>Size: {formatSizeText(item.variant?.size)}</span>
            </div>

            {isUnavailable && (
              <span className="inline-flex rounded border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-red-300">
                Out of stock / Unavailable
              </span>
            )}

            {!isUnavailable && item.isPriceChanged && (
              <p
                className={`text-xs font-medium ${
                  liveDiscounted < snapshotDiscounted
                    ? "text-[#8EAF20]"
                    : "text-amber-300"
                }`}
              >
                {liveDiscounted < snapshotDiscounted
                  ? `Price dropped from ${formatPrice(snapshotDiscounted, liveCurrency)} to ${formatPrice(liveDiscounted, liveCurrency)}`
                  : `Price changed from ${formatPrice(snapshotDiscounted, liveCurrency)} to ${formatPrice(liveDiscounted, liveCurrency)}`}
              </p>
            )}
          </div>

          {/* Item Subtotal & Unit Price */}
          <div className="text-left sm:text-right space-y-0.5 shrink-0">
            <p className="text-base font-semibold text-[#F3F3F5]">
              {isUnavailable
                ? "—"
                : formatPrice(item.itemSubtotal, liveCurrency)}
            </p>
            {!isUnavailable && liveBase > liveDiscounted && (
              <p className="text-xs text-[#A0A0A8] line-through">
                {formatPrice(liveBase * item.quantity, liveCurrency)}
              </p>
            )}
          </div>
        </div>

        {/* Quantity Controls & Remove */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#222226] pt-3">
          {!isUnavailable ? (
            <div className="inline-flex items-center rounded border border-[#222226] bg-[#0B0B0C]">
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleDecrement}
                aria-label="Decrease quantity"
                className="px-3 py-1.5 text-sm font-semibold text-[#F3F3F5] hover:text-[#8EAF20] disabled:opacity-40 cursor-pointer"
              >
                &minus;
              </button>
              <input
                type="number"
                min="0"
                max={maxAvailable || undefined}
                disabled={isUpdating}
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                onBlur={commitCustomQuantity}
                onKeyDown={handleKeyDown}
                aria-label="Quantity"
                className="w-12 bg-transparent py-1.5 text-center text-xs font-semibold text-[#F3F3F5] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                disabled={isUpdating || atStockCap}
                onClick={handleIncrement}
                aria-label="Increase quantity"
                className="px-3 py-1.5 text-sm font-semibold text-[#F3F3F5] hover:text-[#8EAF20] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          ) : (
            <span className="text-xs text-[#A0A0A8]">
              Excluded from order total
            </span>
          )}

          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onRemoveItem(item._id)}
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-red-300 disabled:opacity-40 transition-colors cursor-pointer"
          >
            {isUpdating ? "Updating..." : "Remove"}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Shopping Cart page for Snitch.
 */
const Cart = () => {
  const navigate = useNavigate();
  const { handleGetCart, handleUpdateQuantity, handleRemoveItem } = useCart();

  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const {
    items,
    totalBasePrice,
    totalSavings,
    totalPrice,
    totalItems,
    currency,
    updatingItemId,
    loading,
    error,
  } = useSelector((state) => state.cart);

  useEffect(() => {
    if (currentUser) {
      handleGetCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id || currentUser?.id]);

  const validItems = (items || []).filter((item) => item && item._id);
  const errorMessage = extractExactError(error);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 flex items-baseline justify-between border-b border-[#222226] pb-5">
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F3F5]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Shopping Cart
        </h1>
        {totalItems > 0 && (
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </span>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-8 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {!currentUser ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
          <p className="text-base font-medium text-[#F3F3F5]">
            Sign in to view your cart
          </p>
          <Link
            to="/login"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Sign In
          </Link>
        </div>
      ) : loading && validItems.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading cart...
        </div>
      ) : validItems.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
          <p className="text-base font-medium text-[#F3F3F5]">
            Your cart is empty
          </p>
          <Link
            to="/"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {validItems.map((item) => (
              <CartItemRow
                key={item._id}
                item={item}
                updatingItemId={updatingItemId}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
              />
            ))}
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded border border-[#222226] bg-[#121215] p-6 space-y-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5] border-b border-[#222226] pb-4">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-[#A0A0A8]">
                  <span>Total MRP ({totalItems || 0} items)</span>
                  <span className="text-[#F3F3F5]">
                    {formatPrice(totalBasePrice ?? 0, currency)}
                  </span>
                </div>

                {(totalSavings ?? 0) > 0 && (
                  <div className="flex items-center justify-between text-[#8EAF20]">
                    <span>Total Savings</span>
                    <span>&minus;{formatPrice(totalSavings, currency)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[#222226] pt-4 text-base font-semibold text-[#F3F3F5]">
                  <span>Total</span>
                  <span>{formatPrice(totalPrice ?? 0, currency)}</span>
                </div>
              </div>

              {/* Savings Highlight */}
              {(totalSavings ?? 0) > 0 && (totalBasePrice ?? 0) > 0 && (
                <div className="rounded border border-[#8EAF20]/30 bg-[#8EAF20]/10 px-3.5 py-2.5 text-xs text-[#8EAF20]">
                  You save{" "}
                  <span className="font-semibold">
                    {formatPrice(totalSavings, currency)}
                  </span>{" "}
                  ({Math.round((totalSavings / totalBasePrice) * 100)}% off MRP) on this order.
                </div>
              )}

              {/* Order Perks & Assurance */}
              <div className="space-y-2.5 border-t border-[#222226] pt-5 text-xs text-[#A0A0A8]">
                <div className="flex items-center justify-between">
                  <span>Express Shipping</span>
                  <span className={(totalPrice ?? 0) >= 499 ? "font-medium text-[#8EAF20]" : "font-medium text-[#F3F3F5]"}>
                    {(totalPrice ?? 0) >= 499 ? "Free" : "₹49 (Free ₹499+)"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Returns &amp; Exchanges</span>
                  <span className="font-medium text-[#F3F3F5]">7 Days Easy</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Payment Options</span>
                  <span className="font-medium text-[#F3F3F5]">UPI · Cards · COD</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={(totalItems ?? 0) === 0}
                  onClick={() => navigate("/checkout")}
                  className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
                <Link
                  to="/"
                  className="block w-full rounded border border-[#222226] px-6 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:border-[#F3F3F5]/40 hover:text-[#F3F3F5] transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default Cart;
