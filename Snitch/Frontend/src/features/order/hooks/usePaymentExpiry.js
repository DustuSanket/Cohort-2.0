import { useEffect, useState } from "react";

/**
 * Returns remaining milliseconds until expiresAt and whether it has expired.
 */
export function usePaymentExpiry(expiresAt) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const target = new Date(expiresAt).getTime();
    if (Number.isNaN(target)) return;

    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  if (!expiresAt) {
    return { remainingMs: null, isExpired: false, formatted: null };
  }

  const targetMs = new Date(expiresAt).getTime();
  if (Number.isNaN(targetMs)) {
    return { remainingMs: null, isExpired: false, formatted: null };
  }

  const remainingMs = Math.max(0, targetMs - now);
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return {
    remainingMs,
    isExpired: remainingMs <= 0,
    formatted,
  };
}
