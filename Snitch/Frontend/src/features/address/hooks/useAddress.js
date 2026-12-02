import { useDispatch } from "react-redux";
import {
  setAddressLoading,
  setAddressSubmitting,
  setAddressError,
  setAddresses,
  setSelectedAddressId,
  upsertAddressInList,
  removeAddressFromList,
} from "../states/address.slice.js";
import {
  getUserAddresses,
  addAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "../services/address.api.js";

export function useAddress() {
  const dispatch = useDispatch();

  const handleGetAddresses = async () => {
    try {
      dispatch(setAddressLoading(true));
      dispatch(setAddressError(null));
      const data = await getUserAddresses();
      dispatch(setAddresses(data.addresses));
      return true;
    } catch (err) {
      dispatch(
        setAddressError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setAddressLoading(false));
    }
  };

  const handleAddAddress = async (payload) => {
    try {
      dispatch(setAddressSubmitting(true));
      dispatch(setAddressError(null));
      const data = await addAddress(payload);
      dispatch(upsertAddressInList(data.address));
      return data.address;
    } catch (err) {
      dispatch(
        setAddressError(err?.response?.data || { message: err.message }),
      );
      return null;
    } finally {
      dispatch(setAddressSubmitting(false));
    }
  };

  const handleUpdateAddress = async (addressId, payload) => {
    try {
      dispatch(setAddressSubmitting(true));
      dispatch(setAddressError(null));
      const data = await updateAddress(addressId, payload);
      dispatch(upsertAddressInList(data.address));
      return data.address;
    } catch (err) {
      dispatch(
        setAddressError(err?.response?.data || { message: err.message }),
      );
      return null;
    } finally {
      dispatch(setAddressSubmitting(false));
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      dispatch(setAddressSubmitting(true));
      dispatch(setAddressError(null));
      const data = await setDefaultAddress(addressId);
      dispatch(upsertAddressInList(data.address));
      return true;
    } catch (err) {
      dispatch(
        setAddressError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setAddressSubmitting(false));
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      dispatch(setAddressSubmitting(true));
      dispatch(setAddressError(null));
      await deleteAddress(addressId);
      dispatch(removeAddressFromList(addressId));
      return true;
    } catch (err) {
      dispatch(
        setAddressError(err?.response?.data || { message: err.message }),
      );
      return false;
    } finally {
      dispatch(setAddressSubmitting(false));
    }
  };

  const handleSelectAddress = (addressId) => {
    dispatch(setSelectedAddressId(addressId));
  };

  return {
    handleGetAddresses,
    handleAddAddress,
    handleUpdateAddress,
    handleSetDefaultAddress,
    handleDeleteAddress,
    handleSelectAddress,
  };
}
