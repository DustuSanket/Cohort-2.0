import { useEffect } from "react";
import { Outlet } from "react-router";
import { useSelector } from "react-redux";
import Navbar from "../features/shared/Navbar.jsx";
import { useCart } from "../features/cart/hooks/useCart.js";
import { useWishlist } from "../features/wishlist/hooks/useWishlist.js";

/**
 * Storefront layout wrapper using React Router <Outlet />.
 * Keeps Navbar persistent across storefront & customer pages (excluded from Seller Studio).
 */
const AppLayout = () => {
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;
  const { handleGetCart } = useCart();
  const { handleGetWishlist } = useWishlist();

  useEffect(() => {
    if (currentUser) {
      handleGetCart();
      handleGetWishlist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id || currentUser?.id]);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      <Navbar />
      <Outlet />
    </div>
  );
};

export default AppLayout;
