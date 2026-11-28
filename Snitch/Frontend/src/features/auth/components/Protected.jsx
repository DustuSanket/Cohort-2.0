import { useSelector } from "react-redux";
import { Navigate } from "react-router";

const Protected = ({ children, role = "Buyer" }) => {
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);
  const authChecked = useSelector((state) => state.auth.authChecked);

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-[#A0A0A8] flex items-center justify-center text-xs font-semibold uppercase tracking-[0.18em]">
        Loading...
      </div>
    );
  }

  const currentUser = user?.user || user;

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && currentUser.role !== role) {
    return (
      <Navigate
        to={currentUser.role === "Seller" ? "/seller/dashboard" : "/"}
        replace
      />
    );
  }

  return children;
};

export default Protected;
