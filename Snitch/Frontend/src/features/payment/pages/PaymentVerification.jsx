import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { usePayment } from "../hooks/usePayment.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * PaymentVerification (/checkout/verify).
 * Verifies Cashfree redirect payments; distraction-free without Storefront Navbar.
 */
const PaymentVerification = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id");

  const { handleVerifyCashfreeRedirect, handleRetryPayment } = usePayment();
  const {
    currentOrder,
    verifyingPayment,
    checkoutLoading,
    error,
  } = useSelector((state) => state.order);

  const [verificationFailed, setVerificationFailed] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    const verify = async () => {
      const verified = await handleVerifyCashfreeRedirect(orderId);
      if (!active) return;
      if (verified && verified._id) {
        navigate(`/orders/${verified._id}/confirmation`, { replace: true });
      } else {
        setVerificationFailed(true);
      }
    };
    verify();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const orderMongoId = currentOrder?._id || null;
  const errorMessage = extractExactError(error);

  const onRetry = async (provider) => {
    if (!orderMongoId) return;
    await handleRetryPayment(orderMongoId, provider, (order) => {
      navigate(`/orders/${order._id}/confirmation`, { replace: true });
    });
  };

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
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
            Payment Verification
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md rounded border border-[#222226] bg-[#121215] p-8 space-y-6 text-center">
          {!orderId ? (
            <>
              <p className="text-base font-medium text-[#F3F3F5]">
                Missing order reference
              </p>
              <Link
                to="/orders"
                className="inline-flex rounded bg-[#8EAF20] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                Go to Your Orders
              </Link>
            </>
          ) : verifyingPayment || !verificationFailed ? (
            <div className="space-y-4 py-4">
              <div className="mx-auto h-8 w-8 rounded-full border-2 border-[#222226] border-t-[#8EAF20] animate-spin" />
              <p className="text-base font-medium text-[#F3F3F5]">
                Verifying your payment...
              </p>
              <p className="text-xs text-[#A0A0A8]">
                Please wait while we confirm your transaction.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-lg font-semibold text-red-300">
                  Payment Verification Failed
                </p>
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 text-left"
                  >
                    {errorMessage}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {orderMongoId && (
                  <>
                    <button
                      type="button"
                      disabled={checkoutLoading}
                      onClick={() => onRetry("razorpay")}
                      className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
                    >
                      Retry with Razorpay
                    </button>
                    <button
                      type="button"
                      disabled={checkoutLoading}
                      onClick={() => onRetry("cashfree")}
                      className="w-full rounded border border-[#8EAF20] bg-[#0B0B0C] hover:bg-[#8EAF20]/10 disabled:opacity-50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20] transition-colors cursor-pointer"
                    >
                      Retry with Cashfree
                    </button>
                  </>
                )}
                <Link
                  to="/orders"
                  className="block w-full rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5] transition-colors"
                >
                  Go to Your Orders
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PaymentVerification;
