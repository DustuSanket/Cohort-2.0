import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder.js";
import { formatPrice } from "../../product/utils/formatPrice.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

/**
 * OrderConfirmation (/orders/:orderId/confirmation).
 * Receipt-style confirmation view without Storefront Navbar.
 */
const OrderConfirmation = () => {
  const { orderId } = useParams();
  const { handleGetOrderDetails } = useOrder();
  const { currentOrder, loading, error } = useSelector((state) => state.order);

  useEffect(() => {
    if (orderId && currentOrder?._id !== orderId) {
      handleGetOrderDetails(orderId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const order = currentOrder?._id === orderId ? currentOrder : null;
  const errorMessage = extractExactError(error);
  const currency = order?.pricing?.currency || "INR";

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      <header className="h-16 w-full border-b border-[#222226] bg-[#0B0B0C]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 sm:px-10">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
            <span>Snitch</span>
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8EAF20]">
            Order Receipt
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12 sm:px-10">
        {errorMessage && (
          <div
            role="alert"
            className="mb-8 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {loading && !order ? (
          <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
            Loading order receipt...
          </div>
        ) : !order ? (
          <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center space-y-4">
            <p className="text-sm text-[#A0A0A8]">Order not found.</p>
            <Link
              to="/orders"
              className="inline-flex rounded bg-[#8EAF20] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
            >
              View Your Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Receipt Header */}
            <div className="rounded border border-[#8EAF20]/40 bg-[#121215] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EAF20]">
                  Order Confirmed
                </p>
                <h1
                  className="text-2xl sm:text-3xl font-bold text-[#F3F3F5]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {order.orderNumber}
                </h1>
                <p className="text-xs text-[#A0A0A8]">
                  Placed on {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
                  {order.orderStatus}
                </span>
                <span className="rounded border border-[#222226] bg-[#0B0B0C] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F3F3F5]">
                  {order.paymentInfo?.method} &bull; {order.paymentInfo?.status}
                </span>
              </div>
            </div>

            {/* Shipping Snapshot + Pricing */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2 text-xs text-[#A0A0A8]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] mb-2">
                  Delivery Address
                </p>
                <p className="text-sm font-semibold text-[#F3F3F5]">
                  {order.shippingAddress?.fullName}
                </p>
                <p>{order.shippingAddress?.addressLine1}</p>
                {order.shippingAddress?.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
                  — {order.shippingAddress?.pincode}
                </p>
                <p>{order.shippingAddress?.country || "India"}</p>
                <p className="pt-1 text-[#F3F3F5]">
                  Phone: {order.shippingAddress?.phone}
                </p>
              </div>

              <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2.5 text-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] mb-2">
                  Pricing Breakdown
                </p>
                <div className="flex justify-between text-[#A0A0A8]">
                  <span>Total MRP</span>
                  <span className="text-[#F3F3F5]">
                    {formatPrice(order.pricing?.totalBasePrice ?? 0, currency)}
                  </span>
                </div>
                {(order.pricing?.totalDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-[#8EAF20]">
                    <span>Discount</span>
                    <span>
                      &minus;
                      {formatPrice(order.pricing.totalDiscount, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#A0A0A8]">
                  <span>Shipping</span>
                  <span className="text-[#8EAF20]">
                    {order.pricing?.shippingFee
                      ? formatPrice(order.pricing.shippingFee, currency)
                      : "Free"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#222226] pt-3 text-base font-semibold text-[#F3F3F5]">
                  <span>Total Paid</span>
                  <span>
                    {formatPrice(
                      order.pricing?.payableAmount ?? order.pricing?.totalAmount ?? 0,
                      currency,
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Itemized List */}
            <div className="rounded border border-[#222226] bg-[#121215] overflow-hidden">
              <div className="border-b border-[#222226] px-6 py-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
                  Items ({order.items?.length || 0})
                </h2>
              </div>
              <div className="divide-y divide-[#222226]">
                {(order.items || []).map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
                        {item.image && (
                          <img
                            src={getOptimizedImageUrl(item.image, 140)}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-medium text-[#F3F3F5] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#A0A0A8]">
                          {(typeof item.color === "object" ? item.color?.name : item.color) || "Standard"} &bull;{" "}
                          {(typeof item.size === "object" ? item.size?.label : item.size) || "FREE"} &bull; Qty:{" "}
                          {item.quantity}
                        </p>
                        <p className="font-mono text-[11px] text-[#A0A0A8]">
                          {item.sku}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="text-sm font-semibold text-[#F3F3F5]">
                        {formatPrice(item.itemSubtotal ?? item.subtotal ?? 0, currency)}
                      </p>
                      <p className="text-xs text-[#A0A0A8]">
                        {formatPrice(
                          item.unitPrice?.discountedPrice ?? item.discountedPrice ?? 0,
                          currency,
                        )}{" "}
                        ea
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/orders"
                className="rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
              >
                View Your Orders
              </Link>
              <Link
                to="/"
                className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default OrderConfirmation;
