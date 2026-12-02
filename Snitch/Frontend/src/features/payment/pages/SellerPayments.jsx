import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import SellerShell from "../../product/components/SellerShell";
import { useOrder } from "../../order/hooks/useOrder";

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const extractErrorMessage = (err) => {
  if (!err) return "";
  if (typeof err === "string") return err;
  return err?.message || err?.error || err?.errors?.[0]?.msg || "Something went wrong.";
};

const getOrderSubtotal = (order) => {
  if (order?.sellerSubtotal !== undefined && order?.sellerSubtotal !== null) {
    return Number(order.sellerSubtotal);
  }
  const payable = order?.pricing?.payableAmount ?? order?.pricing?.totalAmount;
  if (payable !== undefined && payable !== null) {
    return Number(payable);
  }
  const items = Array.isArray(order?.items) ? order.items : [];
  return items.reduce(
    (sum, item) => sum + Number(item.itemTotal ?? Number(item.price || 0) * Number(item.quantity || 1)),
    0
  );
};

const getPaymentBadgeStyle = (status) => {
  switch (status) {
    case "paid":
      return "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]";
    case "failed":
      return "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]";
    case "refunded":
    case "partially_refunded":
      return "border-[#A0A0A8]/40 bg-[#A0A0A8]/10 text-[#D4D4D8]";
    default:
      return "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]";
  }
};

export default function SellerPayments() {
  const { handleGetSellerOrders } = useOrder();
  const { sellerOrders, loading, error } = useSelector((state) => state.order);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    handleGetSellerOrders();
  }, []);

  const validOrders = useMemo(
    () => (sellerOrders || []).filter((o) => o && o._id),
    [sellerOrders]
  );

  const metrics = useMemo(() => {
    let gross = 0;
    let paid = 0;
    let pendingCod = 0;
    let refunded = 0;

    for (const order of validOrders) {
      const amount = getOrderSubtotal(order);
      const payStatus = order.paymentInfo?.status || "pending";
      if (order.orderStatus !== "cancelled") {
        gross += amount;
      }
      if (payStatus === "paid") {
        paid += amount;
      } else if (payStatus === "refunded" || payStatus === "partially_refunded") {
        refunded += amount;
      } else if (order.orderStatus !== "cancelled") {
        pendingCod += amount;
      }
    }

    return { gross, paid, pendingCod, refunded };
  }, [validOrders]);

  const filteredOrders = useMemo(() => {
    if (filterStatus === "all") return validOrders;
    return validOrders.filter((o) => (o.paymentInfo?.status || "pending") === filterStatus);
  }, [validOrders, filterStatus]);

  const displayError = extractErrorMessage(error);

  return (
    <SellerShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#222226] pb-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A0A0A8]">
              Seller Studio
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F3F5]">
              Payments & Payouts
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {["all", "paid", "pending", "failed", "refunded"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`border px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  filterStatus === status
                    ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                    : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Error Banner */}
        {displayError && (
          <div className="border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
            {displayError}
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#222226] bg-[#121215] p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A0A0A8]">
              Gross Revenue
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#F3F3F5]">
              {formatCurrency(metrics.gross)}
            </p>
          </div>
          <div className="border border-[#222226] bg-[#121215] p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A0A0A8]">
              Paid & Settled
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#8EAF20]">
              {formatCurrency(metrics.paid)}
            </p>
          </div>
          <div className="border border-[#222226] bg-[#121215] p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A0A0A8]">
              Pending / COD
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#FCD34D]">
              {formatCurrency(metrics.pendingCod)}
            </p>
          </div>
          <div className="border border-[#222226] bg-[#121215] p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A0A0A8]">
              Refunded
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#A0A0A8]">
              {formatCurrency(metrics.refunded)}
            </p>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="border border-[#222226] bg-[#121215]">
          <div className="border-b border-[#222226] px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F3F5]">
              Order Transactions ({filteredOrders.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-12 animate-pulse bg-[#18181C]" />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#A0A0A8]">
              No transactions found for this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#222226] text-[10px] uppercase tracking-[0.16em] text-[#A0A0A8]">
                    <th className="px-5 py-3.5 font-medium">Order</th>
                    <th className="px-5 py-3.5 font-medium">Date</th>
                    <th className="px-5 py-3.5 font-medium">Buyer</th>
                    <th className="px-5 py-3.5 font-medium">Method</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222226]">
                  {filteredOrders.map((order) => {
                    const buyerName =
                      order.shippingAddress?.fullName ||
                      order.user?.fullName ||
                      order.user?.email ||
                      "Customer";
                    const subtotal = getOrderSubtotal(order);
                    const method = (order.paymentInfo?.method || "cod").toUpperCase();
                    const rawPayStatus = order.paymentInfo?.status || "pending";
                    const payStatus =
                      order.orderStatus === "cancelled" && rawPayStatus === "pending"
                        ? "cancelled"
                        : rawPayStatus;

                    return (
                      <tr
                        key={order._id}
                        className="transition-colors hover:bg-[#18181C]/60"
                      >
                        <td className="px-5 py-4 font-mono text-xs text-[#F3F3F5]">
                          <Link
                            to={`/seller/orders/${order._id}`}
                            className="hover:text-[#8EAF20]"
                          >
                            {order.orderNumber || order._id}
                          </Link>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#A0A0A8]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-sm text-[#F3F3F5]">{buyerName}</td>
                        <td className="px-5 py-4 text-xs font-medium text-[#A0A0A8]">
                          {method}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${getPaymentBadgeStyle(
                              payStatus
                            )}`}
                          >
                            {payStatus.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-[#F3F3F5]">
                          {formatCurrency(subtotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SellerShell>
  );
}
