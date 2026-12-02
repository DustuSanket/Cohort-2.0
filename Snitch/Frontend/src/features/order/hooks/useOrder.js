import { useDispatch } from "react-redux";
import {
  setOrderLoading,
  setCheckoutLoading,
  setOrderError,
  setOrders,
  setSellerOrders,
  setCurrentOrder,
  setCheckoutSession,
  updateOrderInList,
} from "../states/order.slice.js";
import { clearCart } from "../../cart/states/cart.slice.js";
import { usePayment } from "../../payment/hooks/usePayment.js";
import {
  checkoutOrder,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
  getSellerOrders,
  updateOrderItemStatus,
} from "../services/order.api.js";

export function useOrder() {
  const dispatch = useDispatch();
  const { launchRazorpayCheckout, launchCashfreeCheckout } = usePayment();

  const handleCheckout = async (
    { addressId, paymentMethod, notes, items },
    onSuccess,
  ) => {
    try {
      dispatch(setCheckoutLoading(true));
      dispatch(setOrderError(null));

      const isBuyNow = Array.isArray(items) && items.length > 0;
      const data = await checkoutOrder({
        addressId,
        paymentMethod,
        notes,
        ...(isBuyNow ? { items } : {}),
      });

      dispatch(
        setCheckoutSession({ order: data.order, payment: data.payment }),
      );

      if (paymentMethod === "cod") {
        if (!data.order?.isDirectBuy && !isBuyNow) dispatch(clearCart());
        if (onSuccess) onSuccess(data.order);
        return true;
      }

      if (paymentMethod === "razorpay") {
        return await launchRazorpayCheckout(
          data.payment,
          data.order,
          onSuccess,
        );
      }

      if (paymentMethod === "cashfree") {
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

  const handleGetUserOrders = async (params = {}) => {
    try {
      dispatch(setOrderLoading(true));
      dispatch(setOrderError(null));
      const data = await getUserOrders(params);
      dispatch(setOrders(data));
      return true;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setOrderLoading(false));
    }
  };

  const handleGetOrderDetails = async (orderId) => {
    try {
      dispatch(setOrderLoading(true));
      dispatch(setOrderError(null));
      const data = await getOrderDetails(orderId);
      dispatch(setCurrentOrder(data.order));
      return data.order;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return null;
    } finally {
      dispatch(setOrderLoading(false));
    }
  };

  const handleCancelOrder = async (orderId, reason) => {
    try {
      dispatch(setOrderLoading(true));
      dispatch(setOrderError(null));
      const data = await cancelOrder(orderId, reason);
      dispatch(updateOrderInList(data.order));
      return true;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setOrderLoading(false));
    }
  };

  const handleGetSellerOrders = async () => {
    try {
      dispatch(setOrderLoading(true));
      dispatch(setOrderError(null));
      const data = await getSellerOrders();
      dispatch(setSellerOrders(data.orders));
      return true;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setOrderLoading(false));
    }
  };

  const handleUpdateSellerItemStatus = async (orderId, itemId, payload) => {
    try {
      dispatch(setOrderLoading(true));
      dispatch(setOrderError(null));
      const data = await updateOrderItemStatus(orderId, itemId, payload);
      dispatch(updateOrderInList(data.order));
      return true;
    } catch (err) {
      dispatch(setOrderError(err?.response?.data || { message: err.message }));
      return false;
    } finally {
      dispatch(setOrderLoading(false));
    }
  };

  return {
    handleCheckout,
    handleGetUserOrders,
    handleGetOrderDetails,
    handleCancelOrder,
    handleGetSellerOrders,
    handleUpdateSellerItemStatus,
  };
}
