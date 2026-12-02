import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../auth/hooks/useAuth.js";
import { useCategory } from "../category/hooks/useCategory.js";
import { extractCategoryList } from "../category/utils/categoryHelpers.js";

/**
 * Global Storefront Navbar rendered via AppLayout (Outlet).
 * Includes Brand, Newest, Accessories, Categories dropdown (with active indicator),
 * Search bar, Wishlist icon, Cart icon with item count badge, and Profile menu.
 */
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { handleLogout } = useAuth();
  const { handleGetAllCategories } = useCategory();

  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;
  const isSeller = currentUser?.role?.toLowerCase() === "seller";

  const { categories: rawCategories } = useSelector((state) => state.category);
  const totalItems = useSelector((state) => state.cart.totalItems) || 0;
  const wishlistTotalItems =
    useSelector((state) => state.wishlist.totalItems) || 0;

  const activeCategory = searchParams.get("category") || "";
  const urlQuery = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categoriesRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    handleGetAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        categoriesRef.current &&
        !categoriesRef.current.contains(e.target)
      ) {
        setCategoriesOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const dropdownCategories = useMemo(() => {
    return extractCategoryList(rawCategories)
      .filter((c) => c?.title && c.title.toLowerCase() !== "newest")
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [rawCategories]);

  const isNewestActive = location.pathname === "/" && !activeCategory;
  const isAccessoriesActive =
    location.pathname === "/" &&
    activeCategory.toLowerCase() === "accessories";

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    if (location.pathname === "/") {
      const next = new URLSearchParams(searchParams);
      if (val.trim()) {
        next.set("q", val);
      } else {
        next.delete("q");
      }
      setSearchParams(next, { replace: true });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
    setMobileMenuOpen(false);
  };

  const handleCategoryPick = (title) => {
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    navigate(`/?category=${encodeURIComponent(title)}`);
  };

  const onLogout = async () => {
    setProfileOpen(false);
    await handleLogout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#222226] bg-[#0B0B0C]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Left: Brand + Desktop Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link
            to="/"
            onClick={() => setSearchInput("")}
            className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5] hover:opacity-90 transition-opacity"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
            <span>Snitch</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              onClick={() => setSearchInput("")}
              className={`text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                isNewestActive
                  ? "text-[#8EAF20]"
                  : "text-[#A0A0A8] hover:text-[#F3F3F5]"
              }`}
            >
              Newest
            </Link>

            <Link
              to="/?category=Accessories"
              className={`text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                isAccessoriesActive
                  ? "text-[#8EAF20]"
                  : "text-[#A0A0A8] hover:text-[#F3F3F5]"
              }`}
            >
              Accessories
            </Link>

            {/* Categories Dropdown */}
            <div ref={categoriesRef} className="relative">
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  activeCategory && !isAccessoriesActive
                    ? "text-[#8EAF20]"
                    : "text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                <span>Categories</span>
                <svg
                  className={`h-3 w-3 transition-transform ${
                    categoriesOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 top-full mt-3 w-56 rounded border border-[#222226] bg-[#121215] py-2 shadow-xl">
                  {dropdownCategories.length === 0 ? (
                    <p className="px-4 py-2 text-xs text-[#A0A0A8]">
                      No categories available
                    </p>
                  ) : (
                    dropdownCategories.map((cat) => {
                      const isActive =
                        activeCategory.toLowerCase() ===
                        cat.title.toLowerCase();
                      return (
                        <button
                          key={cat._id || cat.slug || cat.title}
                          type="button"
                          onClick={() => handleCategoryPick(cat.title)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#8EAF20]/10 text-[#8EAF20]"
                              : "text-[#F3F3F5] hover:bg-[#18181C]"
                          }`}
                        >
                          <span className="truncate">{cat.title}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8EAF20]" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Center: Search Bar (Desktop) */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:block flex-1 max-w-sm lg:max-w-md mx-2"
        >
          <label htmlFor="navbar-search" className="sr-only">
            Search clothing
          </label>
          <div className="relative flex items-center">
            <svg
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#A0A0A8]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="navbar-search"
              type="search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search products, SKU..."
              className="w-full rounded border border-[#222226] bg-[#121215] py-2 pl-10 pr-4 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/55 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
            />
          </div>
        </form>

        {/* Right: Wishlist, Cart, Profile / Auth, Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {/* Wishlist (Love Icon) with Live Badge */}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            title="Wishlist"
            className="relative p-2 text-[#A0A0A8] hover:text-[#8EAF20] transition-colors"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            {currentUser && wishlistTotalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8EAF20] px-1 text-[10px] font-bold text-[#0B0B0C]">
                {wishlistTotalItems}
              </span>
            )}
          </Link>

          {/* Cart Icon with Item Count Indicator */}
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative p-2 text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {currentUser && totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8EAF20] px-1 text-[10px] font-bold text-[#0B0B0C]">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Profile Menu or Auth Links */}
          {currentUser ? (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-3 py-1.5 text-xs font-medium text-[#F3F3F5] transition-colors cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {currentUser.name || "Profile"}
                </span>
                <svg
                  className="h-3 w-3 text-[#A0A0A8]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-52 rounded border border-[#222226] bg-[#121215] py-2 shadow-xl">
                  <div className="border-b border-[#222226] px-4 py-2.5">
                    <p className="text-xs font-semibold text-[#F3F3F5] truncate">
                      {currentUser.name || "Member"}
                    </p>
                    <p className="text-[11px] text-[#A0A0A8] truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2.5 text-xs font-medium text-[#F3F3F5] hover:bg-[#18181C]"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2.5 text-xs font-medium text-[#F3F3F5] hover:bg-[#18181C]"
                  >
                    Your Orders
                  </Link>
                  <Link
                    to="/addresses"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2.5 text-xs font-medium text-[#F3F3F5] hover:bg-[#18181C]"
                  >
                    Saved Addresses
                  </Link>

                  {isSeller && (
                    <Link
                      to="/seller/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="block px-4 py-2.5 text-xs font-semibold text-[#8EAF20] hover:bg-[#18181C]"
                    >
                      Seller Studio
                    </Link>
                  )}

                  <div className="mt-1 border-t border-[#222226] pt-1">
                    <button
                      type="button"
                      onClick={onLogout}
                      className="block w-full px-4 py-2.5 text-left text-xs font-medium text-red-300 hover:bg-[#18181C] cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] transition-colors"
              >
                Join
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#222226] bg-[#121215] px-5 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit}>
            <input
              type="search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search products, SKU..."
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/55 focus:border-[#8EAF20] focus:outline-none"
            />
          </form>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                isNewestActive
                  ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                  : "border-[#222226] bg-[#0B0B0C] text-[#F3F3F5]"
              }`}
            >
              Newest
            </Link>
            {dropdownCategories.map((cat) => {
              const active =
                activeCategory.toLowerCase() === cat.title.toLowerCase();
              return (
                <button
                  key={cat._id || cat.slug || cat.title}
                  type="button"
                  onClick={() => handleCategoryPick(cat.title)}
                  className={`rounded border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                    active
                      ? "border-[#8EAF20] bg-[#8EAF20] text-[#0B0B0C]"
                      : "border-[#222226] bg-[#0B0B0C] text-[#F3F3F5]"
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
