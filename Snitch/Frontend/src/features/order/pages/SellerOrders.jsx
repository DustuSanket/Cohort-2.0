import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder.js";
import SellerShell from "../../product/components/SellerShell.jsx";
import { formatPrice } from "../../product/utils/formatPrice.js";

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

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending Fulfillment" },
  { key: "shipped", label: "Shipped & Delivered" },
  { key: "cancelled", label: "Cancelled & Refunds" },
];

function orderMatchesTab(order, tabKey) {
  if (tabKey === "all") return true;
  const items = order.items || [];
  const statuses = items.map((i) =>
    (i.status || order.orderStatus || "").toLowerCase(),
  );
  const payStatus = (order.paymentInfo?.status || "").toLowerCase();

  if (tabKey === "pending") {
    return statuses.some((s) => ["pending", "confirmed", "packed"].includes(s));
  }
  if (tabKey === "shipped") {
    return statuses.some((s) => ["shipped", "delivered"].includes(s));
  }
  if (tabKey === "cancelled") {
    return (
      statuses.some((s) => ["cancelled", "returned", "refunded"].includes(s)) ||
      payStatus === "refunded"
    );
  }
  return true;
}

/**
 * SellerOrders (/seller/orders).
 */
const SellerOrders = () => {
  const { handleGetSellerOrders } = useOrder();
  const { sellerOrders, loading, error } = useSelector((state) => state.order);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    handleGetSellerOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validOrders = useMemo(
    () => (sellerOrders || []).filter((o) => o && o._id),
    [sellerOrders],
  );

  const counts = useMemo(() => {
    const map = {};
    FILTER_TABS.forEach((tab) => {
      map[tab.key] = validOrders.filter((o) =>
        orderMatchesTab(o, tab.key),
      ).length;
    });
    return map;
  }, [validOrders]);

  const filteredOrders = useMemo(
    () => validOrders.filter((o) => orderMatchesTab(o, activeTab)),
    [validOrders, activeTab],
  );

  const errorMessage = extractExactError(error);

  return (
    <SellerShell
      title="Orders & Refunds"
      subtitle="Manage incoming customer orders and item fulfillment."
    >
      {/* Filter Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                active
                  ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                  : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:text-[#F3F3F5]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-[#0B0B0C]/15 text-[#0B0B0C]"
                    : "bg-[#18181C] text-[#F3F3F5]"
                }`}
              >
                {counts[tab.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {loading && validOrders.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading seller orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          No orders in this category.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded border border-[#222226] bg-[#121215]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#222226] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Items &amp; Subtotal</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222226] text-sm">
                {filteredOrders.map((order) => {
                  const items = order.items || [];
                  const subtotal = items.reduce(
                    (sum, it) => sum + (Number(it.itemSubtotal ?? it.subtotal) || 0),
                    0,
                  );
                  const totalQty = items.reduce(
                    (sum, it) => sum + (Number(it.quantity) || 0),
                    0,
                  );

                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-[#18181C]/60 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-mono text-xs font-semibold text-[#F3F3F5]">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-[#A0A0A8] mt-0.5">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-[#F3F3F5]">
                          {order.shippingAddress?.fullName || "Customer"}
                        </p>
                        <p className="text-xs text-[#A0A0A8]">
                          {order.shippingAddress?.city || "—"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {(() => {
                          const rawPayStatus = order.paymentInfo?.status || "pending";
                          const displayPayStatus =
                            order.orderStatus === "cancelled" && rawPayStatus === "pending"
                              ? "cancelled"
                              : rawPayStatus;
                          return (
                            <span className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F3F3F5]">
                              {order.paymentInfo?.method || "cod"} &bull;{" "}
                              {displayPayStatus}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#F3F3F5]">
                          {formatPrice(subtotal, "INR")}
                        </p>
                        <p className="text-xs text-[#A0A0A8]">
                          {totalQty} {totalQty === 1 ? "item" : "items"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            order.orderStatus === "cancelled" || order.orderStatus === "returned"
                              ? "border-red-500/30 bg-red-500/10 text-red-300"
                              : "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]"
                          }`}
                        >
                          {order.orderStatus || "pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/seller/orders/${order._id}`}
                            className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5]"
                          >
                            View
                          </Link>
                          {order.orderStatus !== "cancelled" &&
                            order.orderStatus !== "returned" &&
                            order.orderStatus !== "awaiting_payment" && (
                              <Link
                                to={`/seller/orders/${order._id}/edit`}
                                className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
                              >
                                Fulfillment
                              </Link>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {filteredOrders.map((order) => {
              const items = order.items || [];
              const subtotal = items.reduce(
                (sum, it) => sum + (Number(it.itemSubtotal ?? it.subtotal) || 0),
                0,
              );

              return (
                <div
                  key={order._id}
                  className="rounded border border-[#222226] bg-[#121215] p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#F3F3F5]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#A0A0A8] mt-0.5">
                        {formatDate(order.createdAt)} &bull;{" "}
                        {order.shippingAddress?.fullName}
                      </p>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        order.orderStatus === "cancelled" || order.orderStatus === "returned"
                          ? "border-red-500/30 bg-red-500/10 text-red-300"
                          : "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]"
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#222226] pt-3 text-sm">
                    <span className="font-semibold text-[#F3F3F5]">
                      {formatPrice(subtotal, "INR")}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/seller/orders/${order._id}`}
                        className="rounded border border-[#222226] bg-[#0B0B0C] px-3 py-1.5 text-xs font-semibold uppercase text-[#F3F3F5]"
                      >
                        View
                      </Link>
                      {order.orderStatus !== "cancelled" &&
                        order.orderStatus !== "returned" &&
                        order.orderStatus !== "awaiting_payment" && (
                          <Link
                            to={`/seller/orders/${order._id}/edit`}
                            className="rounded bg-[#8EAF20] px-3 py-1.5 text-xs font-semibold uppercase text-[#0B0B0C]"
                          >
                            Fulfill
                          </Link>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </SellerShell>
  );
};

export default SellerOrders;
