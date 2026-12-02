import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useCart } from "../../cart/hooks/useCart.js";
import { useOrder } from "../../order/hooks/useOrder.js";
import AddressSelector from "../../address/components/AddressSelector.jsx";
import { formatPrice } from "../../product/utils/formatPrice.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

const PAYMENT_OPTIONS = [
  {
    id: "razorpay",
    title: "Razorpay",
    subtitle: "UPI, Cards, Netbanking, Wallets",
  },
  {
    id: "cashfree",
    title: "Cashfree Payments",
    subtitle: "Instant UPI, Cards, EMI",
  },
  {
    id: "cod",
    title: "Cash on Delivery (COD)",
    subtitle: "Pay upon delivery",
  },
];

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * Checkout page (/checkout & /order).
 * Distraction-free layout without Storefront Navbar.
 */
const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialPayment = location.state?.paymentMethod || "razorpay";
  const directBuyItem = location.state?.directBuyItem || null;

  const { handleGetCart } = useCart();
  const { handleCheckout } = useOrder();

  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const {
    items,
    totalBasePrice,
    totalSavings,
    totalPrice,
    currency,
    loading: cartLoading,
  } = useSelector((state) => state.cart);
  const selectedAddressId = useSelector(
    (state) => state.address.selectedAddressId,
  );
  const { checkoutLoading, error } = useSelector((state) => state.order);

  const [paymentMethod, setPaymentMethod] = useState(initialPayment);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!directBuyItem && currentUser && items.length === 0) {
      handleGetCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id || currentUser?.id, Boolean(directBuyItem)]);

  const directBuyQty = directBuyItem?.quantity || 1;
  const directBuyBaseUnit = Number(
    directBuyItem?.unitPrice?.basePrice ??
      directBuyItem?.unitPrice?.discountedPrice ??
      0,
  );
  const directBuyDiscUnit = Number(
    directBuyItem?.unitPrice?.discountedPrice ?? directBuyBaseUnit,
  );

  const validItems = directBuyItem
    ? [
        {
          _id: directBuyItem.variantId || directBuyItem.productId,
          product: {
            _id: directBuyItem.productId,
            title: directBuyItem.title,
            slug: directBuyItem.slug,
            images: directBuyItem.image ? [{ url: directBuyItem.image }] : [],
          },
          variant: {
            _id: directBuyItem.variantId,
            sku: directBuyItem.sku,
            color: directBuyItem.color,
            size: directBuyItem.size,
            images: directBuyItem.image ? [{ url: directBuyItem.image }] : [],
          },
          quantity: directBuyQty,
          itemSubtotal: directBuyDiscUnit * directBuyQty,
        },
      ]
    : (items || []).filter((i) => i && i._id && i.product && !i.unavailable);

  const displayBaseTotal = directBuyItem
    ? directBuyBaseUnit * directBuyQty
    : (totalBasePrice ?? 0);
  const displayTotalPrice = directBuyItem
    ? directBuyDiscUnit * directBuyQty
    : (totalPrice ?? 0);
  const displayTotalSavings = directBuyItem
    ? Math.max(0, displayBaseTotal - displayTotalPrice)
    : (totalSavings ?? 0);
  const displayCurrency = directBuyItem
    ? directBuyItem.unitPrice?.currency || "INR"
    : currency;
  const displayShippingFee =
    displayTotalPrice > 0 && displayTotalPrice < 499 ? 49 : 0;
  const displayPayableTotal = displayTotalPrice + displayShippingFee;

  const errorMessage = extractExactError(error);

  const handlePlaceOrder = async () => {
    if (!selectedAddressId || checkoutLoading || validItems.length === 0) {
      return;
    }
    await handleCheckout(
      {
        addressId: selectedAddressId,
        paymentMethod,
        notes: notes.trim(),
        ...(directBuyItem
          ? {
              items: [
                {
                  productId: directBuyItem.productId,
                  variantId: directBuyItem.variantId,
                  quantity: directBuyQty,
                },
              ],
            }
          : {}),
      },
      (order) => {
        navigate(`/orders/${order._id}/confirmation`, { replace: true });
      },
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      {/* Minimal Distraction-Free Checkout Header */}
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#222226] bg-[#0B0B0C]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
              <span>Snitch</span>
            </Link>
            <span className="hidden sm:inline text-xs text-[#222226]">/</span>
            <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
              Secure Checkout
            </span>
          </div>

          <Link
            to="/cart"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
          >
            &larr; Back to Cart
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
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
              Sign in to complete your checkout
            </p>
            <Link
              to="/login"
              className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
            >
              Sign In
            </Link>
          </div>
        ) : !directBuyItem && cartLoading && validItems.length === 0 ? (
          <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
            Loading checkout...
          </div>
        ) : validItems.length === 0 ? (
          <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
            <p className="text-base font-medium text-[#F3F3F5]">
              Your cart is empty
            </p>
            <Link
              to="/"
              className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Column: Delivery Address & Notes */}
            <div className="lg:col-span-7 space-y-8">
              <AddressSelector />

              <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-3">
                <label
                  htmlFor="checkout-notes"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Order / Delivery Notes (Optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or gate code..."
                  className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none resize-y"
                />
              </div>
            </div>

            {/* Right Column: Payment Method & Order Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded border border-[#222226] bg-[#121215] p-6 space-y-6">
                {/* Payment Method */}
                <div className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
                    Payment Method
                  </h2>
                  <div className="space-y-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const selected = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`w-full text-left rounded border px-4 py-3 transition-colors cursor-pointer ${
                            selected
                              ? "border-[#8EAF20] bg-[#8EAF20]/10"
                              : "border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#F3F3F5]">
                              {opt.title}
                            </span>
                            {selected && (
                              <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#A0A0A8] mt-0.5">
                            {opt.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Itemized List */}
                <div className="border-t border-[#222226] pt-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
                      Order Summary ({validItems.length})
                    </h2>
                    {directBuyItem && (
                      <span className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
                        Direct Buy Now
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                    {validItems.map((item) => {
                      const thumb =
                        item.variant?.images?.[0]?.url ||
                        item.product?.images?.[0]?.url ||
                        "";
                      return (
                        <div
                          key={item._id}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-12 w-10 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
                              {thumb && (
                                <img
                                  src={getOptimizedImageUrl(thumb, 120)}
                                  alt={item.product?.title || "Item"}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-[#F3F3F5] truncate">
                                {item.product?.title}
                              </p>
                              <p className="text-[#A0A0A8]">
                                {item.variant?.color?.name || "Standard"} &bull;{" "}
                                {item.variant?.size?.label || "FREE"} &bull; Qty{" "}
                                {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-[#F3F3F5] shrink-0">
                            {formatPrice(item.itemSubtotal, displayCurrency)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="space-y-2.5 border-t border-[#222226] pt-4 text-sm">
                  <div className="flex items-center justify-between text-[#A0A0A8]">
                    <span>Base Total</span>
                    <span className="text-[#F3F3F5]">
                      {formatPrice(displayBaseTotal, displayCurrency)}
                    </span>
                  </div>
                  {displayTotalSavings > 0 && (
                    <div className="flex items-center justify-between text-[#8EAF20]">
                      <span>Total Savings</span>
                      <span>&minus;{formatPrice(displayTotalSavings, displayCurrency)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#A0A0A8]">
                    <span>Shipping {displayShippingFee > 0 ? "(Free ₹499+)" : ""}</span>
                    <span className={displayShippingFee === 0 ? "text-[#8EAF20]" : "text-[#F3F3F5]"}>
                      {displayShippingFee === 0
                        ? "Free"
                        : formatPrice(displayShippingFee, displayCurrency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#222226] pt-3 text-base font-semibold text-[#F3F3F5]">
                    <span>Payable Total</span>
                    <span>{formatPrice(displayPayableTotal, displayCurrency)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                  >
                    {errorMessage}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!selectedAddressId || checkoutLoading}
                  onClick={handlePlaceOrder}
                  className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  {checkoutLoading
                    ? "Processing..."
                    : paymentMethod === "cod"
                      ? "Place COD Order"
                      : `Pay ${formatPrice(displayPayableTotal, displayCurrency)}`}
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default Checkout;
