import { useDispatch, useSelector } from "react-redux";
import { load } from "@cashfreepayments/cashfree-js";
import { useRazorpay } from "react-razorpay";
import {
  setCheckoutLoading,
  setVerifyingPayment,
  setOrderError,
  setCurrentOrder,
  setCheckoutSession,
  clearPaymentSession,
} from "../../order/states/order.slice.js";
import { clearCart } from "../../cart/states/cart.slice.js";
import {
  verifyRazorpayPayment,
  verifyCashfreePayment,
  retryOrderPayment,
  getPaymentHistoryByOrder,
} from "../services/payment.api.js";

export function usePayment() {
  const dispatch = useDispatch();
  const rawUser = useSelector((state) => state.auth.user);
  const user = rawUser?.user || rawUser;
  const {
    Razorpay,
    error: rzpLoadError,
    isLoading: rzpLoading,
  } = useRazorpay();

  const launchRazorpayCheckout = (paymentSession, order, onSuccess) => {
    return new Promise((resolve) => {
      if (rzpLoadError || !Razorpay) {
        dispatch(
          setOrderError({
            message: rzpLoading
              ? "Razorpay SDK is still loading. Please try again in a second."
              : "Razorpay SDK failed to load. Check your internet connection.",
          }),
        );
        return resolve(false);
      }

      const orderTotal = Number(order?.pricing?.totalAmount || 0);
      const sessionAmt = Number(paymentSession.amount || 0);
      const rzpAmount =
        sessionAmt > 0
          ? orderTotal > 0 && sessionAmt === orderTotal
            ? Math.round(sessionAmt * 100)
            : sessionAmt
          : Math.round(orderTotal * 100);

      const options = {
        key: paymentSession.keyId,
        amount: rzpAmount,
        currency: paymentSession.currency || "INR",
        name: "Snitch Store",
        description: `Order #${order.orderNumber}`,
        order_id: paymentSession.gatewayOrderId,
        prefill: {
          name: order.shippingAddress?.fullName || user?.fullName || "",
          email: user?.email || "",
          contact: order.shippingAddress?.phone || "",
        },
        handler: async (razorpay_order_id) => {
          try {
            dispatch(setVerifyingPayment(true));
            const verifiedData = await verifyRazorpayPayment(razorpay_order_id);
            dispatch(setCurrentOrder(verifiedData.order));
            dispatch(clearPaymentSession());
            if (!verifiedData.order?.isDirectBuy) {
              dispatch(clearCart());
            }
            if (onSuccess) onSuccess(verifiedData.order);
            resolve(true);
          } catch (err) {
            dispatch(
              setOrderError(err?.response?.data || { message: err.message }),
            );
            resolve(false);
          } finally {
            dispatch(setVerifyingPayment(false));
          }
        },
        modal: {
          ondismiss: () => resolve(false),
        },
      };

      const rzp = new Razorpay(options);

      rzp.on("payment.failed", (failureRes) => {
        dispatch(
          setOrderError({
            message:
              failureRes?.error?.description ||
              "Razorpay payment failed. You can retry below.",
          }),
        );
        resolve(false);
      });

      rzp.open();
    });
  };

  const launchCashfreeCheckout = async (paymentSession) => {
    const cashfree = await load({
      mode: import.meta.env.VITE_CASHFREE_MODE || "sandbox",
    });

    await cashfree.checkout({
      paymentSessionId: paymentSession.paymentSessionId,
      redirectTarget: "_self",
    });
  };

  const handleVerifyCashfreeRedirect = async (orderId) => {
    try {
      dispatch(setVerifyingPayment(true));
      dispatch(setOrderError(null));

      const data = await verifyCashfreePayment(orderId);
      dispatch(setCurrentOrder(data.order));
      dispatch(clearPaymentSession());
      if (!data.order?.isDirectBuy) {
        dispatch(clearCart());
      }
      return data.order;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return null;
    } finally {
      dispatch(setVerifyingPayment(false));
    }
  };

  const handleRetryPayment = async (orderId, provider, onSuccess) => {
    try {
      dispatch(setCheckoutLoading(true));
      dispatch(setOrderError(null));

      const data = await retryOrderPayment(orderId, provider);
      dispatch(
        setCheckoutSession({ order: data.order, payment: data.payment }),
      );

      if (provider === "razorpay") {
        return await launchRazorpayCheckout(
          data.payment,
          data.order,
          onSuccess,
        );
      }

      if (provider === "cashfree") {
        await launchCashfreeCheckout(data.payment);
        return true;
      }

      return false;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setCheckoutLoading(false));
    }
  };

  const handleGetPaymentHistory = async (orderId) => {
    try {
      const data = await getPaymentHistoryByOrder(orderId);
      return data.payments;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return [];
    }
  };

  return {
    launchRazorpayCheckout,
    launchCashfreeCheckout,
    handleVerifyCashfreeRedirect,
    handleRetryPayment,
    handleGetPaymentHistory,
  };
}
