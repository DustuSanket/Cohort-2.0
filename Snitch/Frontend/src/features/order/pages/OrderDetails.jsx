import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder";
import { usePayment } from "../../payment/hooks/usePayment";
import { PaymentCountdown } from "../components/PaymentCountdown";
import { usePaymentExpiry } from "../hooks/usePaymentExpiry";

const FULFILLMENT_STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDateTime = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const extractErrorMessage = (err) => {
  if (!err) return "";
  if (typeof err === "string") return err;
  return err?.message || err?.error || err?.errors?.[0]?.msg || "Something went wrong.";
};

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "delivered":
    case "paid":
      return "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]";
    case "shipped":
    case "placed":
    case "processing":
    case "confirmed":
    case "packed":
      return "border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#93C5FD]";
    case "cancelled":
    case "returned":
    case "failed":
      return "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]";
    case "refunded":
    case "partially_refunded":
      return "border-[#A0A0A8]/40 bg-[#A0A0A8]/10 text-[#D4D4D8]";
    default:
      return "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]";
  }
};

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { handleGetOrderDetails, handleCancelOrder } = useOrder();
  const { handleRetryPayment, handleGetPaymentHistory } = usePayment();
  const { currentOrder, loading, verifyingPayment, error } = useSelector(
    (state) => state.order
  );

  const [payments, setPayments] = useState([]);
  const [actionError, setActionError] = useState("");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [retryingProvider, setRetryingProvider] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    handleGetOrderDetails(orderId);
    handleGetPaymentHistory(orderId).then((list) => {
      if (active && Array.isArray(list)) {
        setPayments(list.filter((p) => p && p._id));
      }
    });
    return () => {
      active = false;
    };
  }, [orderId]);

  const order = currentOrder && currentOrder._id === orderId ? currentOrder : null;
  const { isExpired: isPaymentWindowExpired } = usePaymentExpiry(
    order?.stockReservationExpiresAt
  );
  const displayError = actionError || extractErrorMessage(error);

  const onRetry = async (provider) => {
    if (!order?._id) return;
    setActionError("");
    setRetryingProvider(provider);
    try {
      await handleRetryPayment(order._id, provider, (verifiedOrder) => {
        navigate(`/orders/${verifiedOrder?._id || order._id}/confirmation`, {
          state: { order: verifiedOrder },
        });
      });
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setRetryingProvider("");
    }
  };

  const onConfirmCancel = async (e) => {
    e.preventDefault();
    if (!order?._id) return;
    setActionError("");
    setCancelling(true);
    try {
      const ok = await handleCancelOrder(order._id, cancelReason.trim());
      if (ok) {
        setCancelModalOpen(false);
        setCancelReason("");
        await handleGetOrderDetails(order._id);
        const list = await handleGetPaymentHistory(order._id);
        if (Array.isArray(list)) {
          setPayments(list.filter((p) => p && p._id));
        }
      }
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading && !order) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] px-4 py-10 text-[#F3F3F5] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="h-24 animate-pulse border border-[#222226] bg-[#121215]" />
          <div className="h-64 animate-pulse border border-[#222226] bg-[#121215]" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] px-4 py-16 text-[#F3F3F5] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl border border-[#222226] bg-[#121215] p-8 text-center">
          {displayError ? (
            <p className="mb-4 text-sm text-[#FCA5A5]">{displayError}</p>
          ) : (
            <p className="mb-4 text-sm text-[#A0A0A8]">Order not found.</p>
          )}
          <Link
            to="/orders"
            className="inline-block border border-[#222226] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] hover:border-[#8EAF20]"
          >
            Back to Your Orders
          </Link>
        </div>
      </div>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];
  const addr = order.shippingAddress || {};
  const pricing = order.pricing || {};
  const needsPayment =
    order.paymentInfo?.method !== "cod" &&
    order.paymentInfo?.status !== "paid" &&
    order.orderStatus !== "cancelled";
  const canCancel =
    order.orderStatus === "awaiting_payment" ||
    order.orderStatus === "placed" ||
    order.orderStatus === "processing";
  const rawPayStatus = order.paymentInfo?.status || "pending";
  const displayPayStatus =
    order.orderStatus === "cancelled" && rawPayStatus === "pending"
      ? "cancelled"
      : rawPayStatus;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#222226] pb-6">
          <div>
            <Link
              to="/orders"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#A0A0A8] transition-colors hover:text-[#F3F3F5]"
            >
              ← Back to Your Orders
            </Link>
            <h1 className="mt-3 font-mono text-2xl font-semibold tracking-tight text-[#F3F3F5] sm:text-3xl">
              {order.orderNumber || order._id}
            </h1>
            <p className="mt-1 text-xs text-[#A0A0A8]">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${getStatusBadgeStyle(
                displayPayStatus
              )}`}
            >
              {(order.paymentInfo?.method || "cod").toUpperCase()} ·{" "}
              {displayPayStatus.replace("_", " ")}
            </span>
            <span
              className={`border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${getStatusBadgeStyle(
                order.orderStatus
              )}`}
            >
              {order.orderStatus || "pending"}
            </span>
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="border border-[#EF4444]/40 bg-transparent px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/10"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Error Banner */}
        {displayError && (
          <div className="mt-6 border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
            {displayError}
          </div>
        )}

        {/* Cancellation Info */}
        {order.orderStatus === "cancelled" && order.cancellation?.reason && (
          <div className="mt-6 border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]">
            <span className="font-semibold uppercase tracking-[0.12em]">
              Cancellation Reason:
            </span>{" "}
            {order.cancellation.reason}
          </div>
        )}

        {/* Retry / Switch Payment Bar */}
        {needsPayment && (
          <div className="mt-6 flex flex-col justify-between gap-4 border border-[#F59E0B]/40 bg-[#121215] p-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FCD34D]">
                  Payment Pending
                </p>
                {order.stockReservationExpiresAt && (
                  <PaymentCountdown expiresAt={order.stockReservationExpiresAt} />
                )}
              </div>
              <p className="text-sm text-[#A0A0A8]">
                {isPaymentWindowExpired
                  ? "The 30-minute payment window has expired. Please place a new order."
                  : "Complete your payment before the timer expires to confirm this order."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={
                  isPaymentWindowExpired ||
                  Boolean(retryingProvider) ||
                  verifyingPayment
                }
                onClick={() => onRetry("razorpay")}
                className="border border-[#8EAF20] bg-[#8EAF20] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors hover:bg-[#9EC226] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {retryingProvider === "razorpay" ? "Opening Razorpay..." : "Pay via Razorpay"}
              </button>
              <button
                type="button"
                disabled={
                  isPaymentWindowExpired ||
                  Boolean(retryingProvider) ||
                  verifyingPayment
                }
                onClick={() => onRetry("cashfree")}
                className="border border-[#222226] bg-[#18181C] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors hover:border-[#8EAF20] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {retryingProvider === "cashfree" ? "Opening Cashfree..." : "Pay via Cashfree"}
              </button>
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left 2 Cols: Items + Fulfillment Tracker + Payment History */}
          <div className="space-y-8 lg:col-span-2">
            {/* Items */}
            <div className="border border-[#222226] bg-[#121215]">
              <div className="border-b border-[#222226] px-5 py-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F3F5]">
                  Items ({items.length})
                </h2>
              </div>

              <div className="divide-y divide-[#222226]">
                {items.map((item, idx) => {
                  const itemStatus = item.itemStatus || order.orderStatus || "pending";
                  const isCancelledOrReturned =
                    itemStatus === "cancelled" || itemStatus === "returned";
                  const activeStepIdx = FULFILLMENT_STEPS.indexOf(itemStatus);
                  const thumb =
                    item.image ||
                    item.variant?.images?.[0]?.url ||
                    item.product?.images?.[0]?.url;
                  const productSlugOrId = item.product?.slug || item.product;

                  return (
                    <div key={item._id || idx} className="p-5">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="h-24 w-20 shrink-0 overflow-hidden border border-[#222226] bg-[#18181C]">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={item.title || "Product"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-[#A0A0A8]">
                              No Image
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-medium text-[#F3F3F5]">
                                {item.title || "Product"}
                              </h3>
                              <p className="mt-1 text-xs text-[#A0A0A8]">
                                {(() => {
                                  const rawSize = item.variantSnapshot?.size ?? item.size;
                                  const sizeLabel = typeof rawSize === "object" ? rawSize?.label : rawSize;
                                  return sizeLabel ? `Size: ${sizeLabel}` : "";
                                })()}
                                {(() => {
                                  const rawColor = item.variantSnapshot?.color ?? item.color;
                                  const colorName = typeof rawColor === "object" ? rawColor?.name : rawColor;
                                  return colorName ? ` · Color: ${colorName}` : "";
                                })()}
                                {item.variantSnapshot?.sku ? ` · SKU: ${item.variantSnapshot.sku}` : ""}
                              </p>
                              <p className="mt-1 text-xs text-[#A0A0A8]">
                                Qty: {item.quantity} ×{" "}
                                {formatCurrency(item.unitPrice?.discountedPrice ?? item.price)}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-semibold text-[#F3F3F5]">
                                {formatCurrency(
                                  item.itemSubtotal ??
                                    item.itemTotal ??
                                    Number(item.unitPrice?.discountedPrice ?? item.price ?? 0) *
                                      Number(item.quantity || 1)
                                )}
                              </p>
                              <span
                                className={`mt-1 inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${getStatusBadgeStyle(
                                  itemStatus
                                )}`}
                              >
                                {itemStatus}
                              </span>
                            </div>
                          </div>

                          {/* Tracking & Review CTA */}
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                            {item.tracking?.trackingId ? (
                              <p className="text-xs text-[#A0A0A8]">
                                Courier:{" "}
                                <span className="text-[#F3F3F5]">
                                  {item.tracking.courier || "Partner"}
                                </span>{" "}
                                · Tracking ID:{" "}
                                <span className="font-mono text-[#F3F3F5]">
                                  {item.tracking.trackingId}
                                </span>
                              </p>
                            ) : (
                              <span />
                            )}

                            {itemStatus === "delivered" && productSlugOrId && (
                              <Link
                                to={`/product/${productSlugOrId}`}
                                className="border border-[#8EAF20] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8EAF20] transition-colors hover:bg-[#8EAF20] hover:text-[#0B0B0C]"
                              >
                                Write a Review
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Fulfillment Stepper */}
                      {!isCancelledOrReturned && (
                        <div className="mt-5 border-t border-[#222226] pt-4">
                          <div className="grid grid-cols-5 gap-2">
                            {FULFILLMENT_STEPS.map((step, stepIdx) => {
                              const completed = activeStepIdx >= stepIdx;
                              return (
                                <div key={step} className="space-y-1.5">
                                  <div
                                    className={`h-1 w-full ${
                                      completed ? "bg-[#8EAF20]" : "bg-[#222226]"
                                    }`}
                                  />
                                  <p
                                    className={`text-[10px] font-medium uppercase tracking-[0.12em] ${
                                      completed ? "text-[#F3F3F5]" : "text-[#6E6E77]"
                                    }`}
                                  >
                                    {step}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment History */}
            <div className="border border-[#222226] bg-[#121215]">
              <div className="border-b border-[#222226] px-5 py-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F3F5]">
                  Payment History
                </h2>
              </div>
              {payments.length === 0 ? (
                <div className="px-5 py-6 text-xs text-[#A0A0A8]">
                  No payment transactions recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-[#222226]">
                  {payments.map((p) => (
                    <div
                      key={p._id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F3F3F5]">
                          {(p.provider || p.method || "Payment").toUpperCase()}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#A0A0A8]">
                          {p.providerPaymentId || p.providerOrderId || p._id}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#A0A0A8]">
                          {formatDateTime(p.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#F3F3F5]">
                          {formatCurrency(p.amount)}
                        </p>
                        <span
                          className={`mt-1 inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${getStatusBadgeStyle(
                            p.status
                          )}`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Col: Shipping & Summary */}
          <div className="space-y-6">
            {/* Shipping Address */}
            <div className="border border-[#222226] bg-[#121215] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F3F5]">
                Shipping Address
              </h2>
              <div className="mt-4 space-y-1 text-sm text-[#A0A0A8]">
                <p className="font-medium text-[#F3F3F5]">{addr.fullName || "—"}</p>
                {addr.phone && <p>{addr.phone}</p>}
                <p>{addr.addressLine1}</p>
                {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                <p>
                  {[addr.city, addr.state, addr.postalCode].filter(Boolean).join(", ")}
                </p>
                {addr.country && <p>{addr.country}</p>}
              </div>
              {order.notes && (
                <div className="mt-4 border-t border-[#222226] pt-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#A0A0A8]">
                    Delivery Notes
                  </p>
                  <p className="mt-1 text-xs text-[#F3F3F5]">{order.notes}</p>
                </div>
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="border border-[#222226] bg-[#121215] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F3F5]">
                Order Summary
              </h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#A0A0A8]">
                  <span>Total MRP</span>
                  <span className="text-[#F3F3F5]">
                    {formatCurrency(pricing.totalBasePrice ?? pricing.itemsTotal ?? pricing.subtotal)}
                  </span>
                </div>
                {Number(pricing.totalDiscount ?? pricing.discount ?? 0) > 0 && (
                  <div className="flex justify-between text-[#8EAF20]">
                    <span>Discount</span>
                    <span>-{formatCurrency(pricing.totalDiscount ?? pricing.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#A0A0A8]">
                  <span>Shipping</span>
                  <span className="text-[#F3F3F5]">
                    {Number(pricing.shippingFee || 0) === 0
                      ? "FREE"
                      : formatCurrency(pricing.shippingFee)}
                  </span>
                </div>
                {Number(pricing.taxAmount ?? pricing.tax ?? 0) > 0 && (
                  <div className="flex justify-between text-[#A0A0A8]">
                    <span>Tax</span>
                    <span className="text-[#F3F3F5]">{formatCurrency(pricing.taxAmount ?? pricing.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#222226] pt-3 text-base font-semibold text-[#F3F3F5]">
                  <span>Total</span>
                  <span>{formatCurrency(pricing.payableAmount ?? pricing.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-md border border-[#222226] bg-[#121215] p-6">
            <h3 className="text-lg font-semibold text-[#F3F3F5]">Cancel Order</h3>
            <p className="mt-1 text-xs text-[#A0A0A8]">
              Please provide a reason for cancelling order{" "}
              <span className="font-mono text-[#F3F3F5]">{order.orderNumber}</span>.
            </p>
            <form onSubmit={onConfirmCancel} className="mt-4 space-y-4">
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation (optional)"
                className="w-full border border-[#222226] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3F3F5] placeholder-[#6E6E77] focus:border-[#8EAF20] focus:outline-none"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setCancelModalOpen(false)}
                  className="border border-[#222226] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5]"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="border border-[#EF4444] bg-[#EF4444] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] disabled:opacity-50"
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
