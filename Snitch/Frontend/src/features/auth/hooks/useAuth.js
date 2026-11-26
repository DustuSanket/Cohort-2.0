import { register, login } from "../services/auth.api";
import { setUser, setLoading, setError } from "../states/auth.slice";
import { useDispatch } from "react-redux";

export const useAuth = () => {
  const dispatch = useDispatch();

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
      dispatch(setUser(response.data));
      return true;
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
      dispatch(setUser(response.data));
      return true;
    } catch (error) {
      dispatch(setError(error?.response?.data || { message: error.message }));
      return false;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return { handleRegister, handleLogin };
};
