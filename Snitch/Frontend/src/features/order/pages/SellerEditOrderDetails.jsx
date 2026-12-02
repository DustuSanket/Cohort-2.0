import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

const ITEM_STATUSES = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

const ItemFulfillmentForm = ({
  orderId,
  item,
  loading,
  orderLocked,
  onUpdateItemStatus,
}) => {
  const currentItemStatus = item.itemStatus || item.status || "pending";
  const isLocked =
    orderLocked ||
    currentItemStatus === "cancelled" ||
    currentItemStatus === "returned";
  const [status, setStatus] = useState(currentItemStatus);
  const [courier, setCourier] = useState(item.tracking?.courier || "");
  const [trackingId, setTrackingId] = useState(item.tracking?.trackingId || "");
  const [savedFeedback, setSavedFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || isLocked) return;
    setSavedFeedback(null);

    const ok = await onUpdateItemStatus(orderId, item._id, {
      status,
      courier: courier.trim(),
      trackingId: trackingId.trim(),
    });

    if (ok) {
      setSavedFeedback("Fulfillment updated.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded border border-[#222226] bg-[#121215] p-6 space-y-5"
    >
      {/* Item Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222226] pb-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-11 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#0B0B0C]">
            {item.image && (
              <img
                src={getOptimizedImageUrl(item.image, 160)}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#F3F3F5]">{item.title}</p>
            <p className="text-xs text-[#A0A0A8]">
              {(typeof item.color === "object" ? item.color?.name : item.color) || "Standard"} &bull; Size:{" "}
              {(typeof item.size === "object" ? item.size?.label : item.size) || "FREE"} &bull; Qty: {item.quantity}
            </p>
            <p className="font-mono text-[11px] text-[#A0A0A8]">
              SKU: {item.sku}
            </p>
          </div>
        </div>

        {savedFeedback && (
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
            {savedFeedback}
          </span>
        )}
      </div>

      {/* Fulfillment Inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor={`status-${item._id}`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Fulfillment Status
          </label>
          <select
            id={`status-${item._id}`}
            disabled={isLocked}
            value={status}
            onChange={(e) => {
              setSavedFeedback(null);
              setStatus(e.target.value);
            }}
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {ITEM_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`courier-${item._id}`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Courier
          </label>
          <input
            id={`courier-${item._id}`}
            type="text"
            disabled={isLocked}
            value={courier}
            onChange={(e) => {
              setSavedFeedback(null);
              setCourier(e.target.value);
            }}
            placeholder="e.g. Delhivery, BlueDart"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`tracking-${item._id}`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Tracking ID
          </label>
          <input
            id={`tracking-${item._id}`}
            type="text"
            disabled={isLocked}
            value={trackingId}
            onChange={(e) => {
              setSavedFeedback(null);
              setTrackingId(e.target.value);
            }}
            placeholder="AWB / Tracking number"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading || isLocked}
          className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
        >
          {isLocked ? "Locked" : loading ? "Updating..." : "Update Item"}
        </button>
      </div>
    </form>
  );
};

/**
 * SellerEditOrderDetails (/seller/orders/:orderId/edit).
 */
const SellerEditOrderDetails = () => {
  const { orderId } = useParams();
  const { handleGetSellerOrders, handleUpdateSellerItemStatus } = useOrder();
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
      title={
        order?.orderNumber
          ? `Edit Fulfillment — ${order.orderNumber}`
          : "Edit Fulfillment"
      }
      action={
        <Link
          to={`/seller/orders/${orderId}`}
          className="rounded border border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]"
        >
          Back to Order Details
        </Link>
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
          Loading order...
        </div>
      ) : !order ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Order not found.
        </div>
      ) : (
        <div className="space-y-6">
          {(order.orderStatus === "cancelled" ||
            order.orderStatus === "returned" ||
            order.orderStatus === "awaiting_payment") && (
            <div
              role="alert"
              className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              This order is {order.orderStatus.replace("_", " ")}. Fulfillment
              status and tracking updates are locked.
            </div>
          )}
          {(order.items || []).map((item) => (
            <ItemFulfillmentForm
              key={item._id}
              orderId={order._id}
              item={item}
              loading={loading}
              orderLocked={
                order.orderStatus === "cancelled" ||
                order.orderStatus === "returned" ||
                order.orderStatus === "awaiting_payment"
              }
              onUpdateItemStatus={handleUpdateSellerItemStatus}
            />
          ))}
        </div>
      )}
    </SellerShell>
  );
};

export default SellerEditOrderDetails;
