import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useOrder } from "../hooks/useOrder";
import { usePayment } from "../../payment/hooks/usePayment";
import { PaymentCountdown } from "../components/PaymentCountdown";
import { usePaymentExpiry } from "../hooks/usePaymentExpiry";

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Awaiting Payment", value: "awaiting_payment" },
  { label: "Placed", value: "placed" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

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

const getOrderStatusStyle = (status) => {
  switch (status) {
    case "delivered":
      return "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]";
    case "shipped":
    case "placed":
    case "processing":
    case "confirmed":
    case "packed":
      return "border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#93C5FD]";
    case "cancelled":
    case "returned":
      return "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]";
    default:
      return "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]";
  }
};

const getPaymentStatusStyle = (status) => {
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

function RetryPaymentActions({
  order,
  isRetrying,
  onRetryPayment,
}) {
  const { isExpired } = usePaymentExpiry(order.stockReservationExpiresAt);

  return (
    <>
      {order.stockReservationExpiresAt && (
        <PaymentCountdown expiresAt={order.stockReservationExpiresAt} />
      )}
      <button
        type="button"
        disabled={isRetrying || isExpired}
        onClick={() => onRetryPayment(order._id, "razorpay")}
        className="border border-[#8EAF20] bg-[#8EAF20] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors hover:bg-[#9EC226] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isRetrying ? "Processing..." : "Pay via Razorpay"}
      </button>
      <button
        type="button"
        disabled={isRetrying || isExpired}
        onClick={() => onRetryPayment(order._id, "cashfree")}
        className="border border-[#222226] bg-[#18181C] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors hover:border-[#8EAF20] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Pay via Cashfree
      </button>
    </>
  );
}

export default function YourOrders() {
  const navigate = useNavigate();
  const { handleGetUserOrders } = useOrder();
  const { handleRetryPayment } = usePayment();
  const { orders, pagination, loading, verifyingPayment, error } = useSelector(
    (state) => state.order
  );

  const [activeStatus, setActiveStatus] = useState("");
  const [page, setPage] = useState(1);
  const [retryingOrderId, setRetryingOrderId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const params = { page };
    if (activeStatus) params.status = activeStatus;
    handleGetUserOrders(params);
  }, [activeStatus, page]);

  const validOrders = (orders || []).filter((o) => o && o._id);
  const currentPage = Number(pagination?.page || page || 1);
  const totalPages = Number(pagination?.totalPages || 1);
  const displayError = actionError || extractErrorMessage(error);

  const handleStatusChange = (val) => {
    setActiveStatus(val);
    setPage(1);
    setActionError("");
  };

  const onRetryPayment = async (orderId, provider) => {
    setActionError("");
    setRetryingOrderId(orderId);
    try {
      await handleRetryPayment(orderId, provider, (verifiedOrder) => {
        const targetId = verifiedOrder?._id || orderId;
        navigate(`/orders/${targetId}/confirmation`, {
          state: { order: verifiedOrder },
        });
      });
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setRetryingOrderId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#222226] pb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A0A0A8]">
            Account
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F3F5] sm:text-3xl">
            Your Orders
          </h1>
        </div>

        {/* Status Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#222226] pb-4">
          {STATUS_TABS.map((tab) => {
            const isActive = activeStatus === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => handleStatusChange(tab.value)}
                className={`border px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                    : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:border-[#3A3A42] hover:text-[#F3F3F5]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Error Banner */}
        {displayError && (
          <div className="mt-6 border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
            {displayError}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse border border-[#222226] bg-[#121215]"
              />
            ))}
          </div>
        ) : validOrders.length === 0 ? (
          <div className="mt-12 border border-[#222226] bg-[#121215] px-6 py-16 text-center">
            <p className="text-base font-medium text-[#F3F3F5]">
              {activeStatus ? `No ${activeStatus} orders found` : "You haven't placed any orders yet"}
            </p>
            <p className="mt-2 text-sm text-[#A0A0A8]">
              Explore our latest drops and essentials to place your first order.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block border border-[#8EAF20] bg-[#8EAF20] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#0B0B0C] transition-colors hover:bg-[#9EC226]"
            >
              Shop Newest
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {validOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const needsPayment =
                order.paymentInfo?.method !== "cod" &&
                order.paymentInfo?.status !== "paid" &&
                order.orderStatus !== "cancelled";
              const isRetryingThis = retryingOrderId === order._id || verifyingPayment;

              return (
                <div
                  key={order._id}
                  className="border border-[#222226] bg-[#121215] transition-colors hover:border-[#323238]"
                >
                  {/* Card Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#222226] px-5 py-4">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#A0A0A8]">
                          Order Number
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-medium text-[#F3F3F5]">
                          {order.orderNumber || order._id}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#A0A0A8]">
                          Placed On
                        </p>
                        <p className="mt-0.5 text-sm text-[#F3F3F5]">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#A0A0A8]">
                          Total
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#F3F3F5]">
                          {formatCurrency(
                            order.pricing?.payableAmount ?? order.pricing?.totalAmount
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(() => {
                        const rawPayStatus = order.paymentInfo?.status || "pending";
                        const displayPayStatus =
                          order.orderStatus === "cancelled" && rawPayStatus === "pending"
                            ? "cancelled"
                            : rawPayStatus;
                        return (
                          <span
                            className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${getPaymentStatusStyle(
                              displayPayStatus
                            )}`}
                          >
                            {(order.paymentInfo?.method || "cod").toUpperCase()} ·{" "}
                            {displayPayStatus.replace("_", " ")}
                          </span>
                        );
                      })()}
                      <span
                        className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${getOrderStatusStyle(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus || "pending"}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-col justify-between gap-5 px-5 py-4 sm:flex-row sm:items-center">
                    {/* Thumbnails & Summary */}
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        {items.slice(0, 4).map((item, idx) => {
                          const thumb =
                            item.image ||
                            item.variant?.images?.[0]?.url ||
                            item.product?.images?.[0]?.url;
                          return (
                            <div
                              key={item._id || idx}
                              className="h-16 w-12 overflow-hidden border border-[#222226] bg-[#18181C]"
                            >
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={item.title || "Item"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-[#A0A0A8]">
                                  —
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {items.length > 4 && (
                          <div className="flex h-16 w-12 items-center justify-center border border-[#222226] bg-[#18181C] text-xs font-medium text-[#A0A0A8]">
                            +{items.length - 4}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F3F3F5]">
                          {items[0]?.title || "Order Items"}
                          {items.length > 1 ? ` + ${items.length - 1} more` : ""}
                        </p>
                        <p className="mt-1 text-xs text-[#A0A0A8]">
                          {items.reduce((sum, i) => sum + Number(i.quantity || 1), 0)} item(s)
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {needsPayment && (
                        <RetryPaymentActions
                          order={order}
                          isRetrying={isRetryingThis}
                          onRetryPayment={onRetryPayment}
                        />
                      )}

                      <Link
                        to={`/orders/${order._id}`}
                        className="border border-[#222226] bg-transparent px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors hover:border-[#F3F3F5]"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-[#222226] pt-6">
            <p className="text-xs text-[#A0A0A8]">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="border border-[#222226] bg-[#121215] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F3F3F5] transition-colors hover:border-[#3A3A42] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="border border-[#222226] bg-[#121215] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F3F3F5] transition-colors hover:border-[#3A3A42] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
