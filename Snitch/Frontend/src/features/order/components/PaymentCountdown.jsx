import { usePaymentExpiry } from "../hooks/usePaymentExpiry";

/**
 * Displays a crisp mm:ss countdown badge for awaiting_payment orders.
 */
export function PaymentCountdown({ expiresAt }) {
  const { isExpired, formatted } = usePaymentExpiry(expiresAt);

  if (!formatted) return null;

  if (isExpired) {
    return (
      <span className="border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FCA5A5]">
        Payment window expired
      </span>
    );
  }

  return (
    <span className="border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#FCD34D]">
      Expires in {formatted}
    </span>
  );
}
