import { useSelector } from "react-redux";
import { Navigate } from "react-router";

/**
 * Prevents authenticated users from visiting guest-only pages (/login, /register).
 * Redirects Buyers to `/` and Sellers to `/seller/dashboard`.
 */
const GuestOnly = ({ children }) => {
  const user = useSelector((state) => state.auth.user);
  const authChecked = useSelector((state) => state.auth.authChecked);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-[#A0A0A8] flex items-center justify-center text-xs font-semibold uppercase tracking-[0.18em]">
        Loading...
      </div>
    );
  }

  const currentUser = user?.user || user;

  if (currentUser) {
    return (
      <Navigate
        to={currentUser.role === "Seller" ? "/seller/dashboard" : "/"}
        replace
      />
    );
  }

  return children;
};

export default GuestOnly;
