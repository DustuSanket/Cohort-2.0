import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder.js";
import SellerShell from "../../product/components/SellerShell.jsx";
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
 * SellerOrderDetails (/seller/orders/:orderId).
 * Read-only breakdown of the order's shipping, payment, and seller items.
 */
const SellerOrderDetails = () => {
  const { orderId } = useParams();
  const { handleGetSellerOrders } = useOrder();
  const { sellerOrders, loading, error } = useSelector((state) => state.order);

  useEffect(() => {
    if (!sellerOrders || sellerOrders.length === 0) {
      handleGetSellerOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const order = useMemo(
    () => (sellerOrders || []).find((o) => o && o._id === orderId) || null,
    [sellerOrders, orderId],
  );

  const errorMessage = extractExactError(error);

  return (
    <SellerShell
      title={order?.orderNumber ? `Order ${order.orderNumber}` : "Order Details"}
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/seller/orders"
            className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]"
          >
            Back to Orders
          </Link>
          {order &&
            order.orderStatus !== "cancelled" &&
            order.orderStatus !== "returned" &&
            order.orderStatus !== "awaiting_payment" && (
              <Link
                to={`/seller/orders/${order._id}/edit`}
                className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                Edit Fulfillment
              </Link>
            )}
        </div>
      }
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {loading && !order ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading order details...
        </div>
      ) : !order ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Order not found.
        </div>
      ) : (
        <div className="space-y-8">
          {(order.orderStatus === "cancelled" ||
            order.orderStatus === "returned") && (
            <div className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              This order is {order.orderStatus} — fulfillment updates are locked.
              {order.cancellation?.reason && (
                <span className="block mt-1 text-xs">
                  Reason: {order.cancellation.reason}
                </span>
              )}
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Order Metadata
              </p>
              <p className="font-mono text-sm font-semibold text-[#F3F3F5]">
                {order.orderNumber}
              </p>
              <p className="text-xs text-[#A0A0A8]">
                Placed {formatDate(order.createdAt)}
              </p>
              <span className="inline-flex rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#8EAF20]">
                {order.orderStatus}
              </span>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-1.5 text-xs text-[#A0A0A8]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] mb-2">
                Shipping Address
              </p>
              <p className="text-sm font-semibold text-[#F3F3F5]">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && (
                <p>{order.shippingAddress.addressLine2}</p>
              )}
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state} —{" "}
                {order.shippingAddress?.pincode}
              </p>
              <p>Phone: {order.shippingAddress?.phone}</p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Payment
              </p>
              <p className="text-sm font-semibold uppercase text-[#F3F3F5]">
                {order.paymentInfo?.method || "COD"}
              </p>
              <span className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
                {order.orderStatus === "cancelled" &&
                (order.paymentInfo?.status || "pending") === "pending"
                  ? "cancelled"
                  : order.paymentInfo?.status || "pending"}
              </span>
            </div>
          </div>

          {/* Seller Items */}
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
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
                      {item.image && (
                        <img
                          src={getOptimizedImageUrl(item.image, 160)}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[#F3F3F5]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#A0A0A8]">
                        {(typeof item.color === "object" ? item.color?.name : item.color) || "Standard"} &bull; Size:{" "}
                        {(typeof item.size === "object" ? item.size?.label : item.size) || "FREE"} &bull; Qty:{" "}
                        {item.quantity}
                      </p>
                      <p className="font-mono text-[11px] text-[#A0A0A8]">
                        SKU: {item.sku}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 text-sm">
                    <span className="font-semibold text-[#F3F3F5]">
                      {formatPrice(item.itemSubtotal ?? item.subtotal ?? 0, "INR")}{" "}
                      <span className="text-xs font-normal text-[#A0A0A8]">
                        ({formatPrice(item.unitPrice?.discountedPrice ?? item.discountedPrice ?? 0, "INR")} ea)
                      </span>
                    </span>
                    <span className="inline-flex self-start sm:self-end rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8EAF20]">
                      {item.itemStatus || item.status}
                    </span>
                    {(item.tracking?.courier || item.tracking?.trackingId) && (
                      <p className="text-xs text-[#A0A0A8]">
                        {item.tracking.courier} • {item.tracking.trackingId}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SellerShell>
  );
};

export default SellerOrderDetails;
