import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  setOrUpdatePassword,
} from "../services/auth.api.js";
import {
  setUser,
  setLoading,
  setError,
  setAuthChecked,
} from "../states/auth.slice.js";
import { clearCart } from "../../cart/states/cart.slice.js";
import { clearWishlist } from "../../wishlist/states/wishlist.slice.js";
import { clearAddresses } from "../../address/states/address.slice.js";
import { clearOrders } from "../../order/states/order.slice.js";
import { clearReviews } from "../../review/states/review.slice.js";
import { useDispatch, useSelector } from "react-redux";

export const useAuth = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const handleRegister = async (
    name,
    email,
    contact,
    password,
    isSeller = false,
  ) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await register(name, email, contact, password, isSeller);
      const userData = response.data?.user || response.data;
      dispatch(setUser(userData));
      return userData;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async (identifier, password) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await login(identifier, password);
      const userData = response.data?.user || response.data;
      dispatch(setUser(userData));
      return userData;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogout = async () => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      await logout();
      dispatch(setUser(null));
      dispatch(clearCart());
      dispatch(clearWishlist());
      dispatch(clearAddresses());
      dispatch(clearOrders());
      dispatch(clearReviews());
      return true;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getMe();
      const userData = response.data?.user || response.data;
      dispatch(setUser(userData));
      return userData;
    } catch {
      dispatch(setUser(null));
      return false;
    } finally {
      dispatch(setLoading(false));
      dispatch(setAuthChecked(true));
    }
  };

  const handleUpdateProfile = async (name, contact) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await updateProfile(name, contact);
      const userData = response.data?.user || response.data;
      dispatch(setUser(userData));
      return userData;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleSetOrUpdatePassword = async (
    currentPassword,
    newPassword,
    confirmPassword,
  ) => {
    try {
      dispatch(setError(null));
      dispatch(setLoading(true));
      const response = await setOrUpdatePassword(
        currentPassword,
        newPassword,
        confirmPassword,
      );
      if (user) {
        dispatch(setUser({ ...user, hasPassword: true }));
      }
      return response.data;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    handleRegister,
    handleLogin,
    handleLogout,
    handleGetMe,
    handleUpdateProfile,
    handleSetOrUpdatePassword,
  };
};
