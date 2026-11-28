import { Link } from "react-router";
import { useSelector } from "react-redux";

/**
 * Sticky top navigation for Snitch storefront pages (Home & Product).
 * Includes brand mark, optional inline search, seller link, and auth actions.
 */
const StorefrontNavbar = ({ searchQuery, onSearchChange }) => {
  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;
  const isSeller = currentUser?.role === "Seller";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#222226] bg-[#0B0B0C]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 sm:px-10 lg:px-16">
        {/* Left: Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5] hover:opacity-90 transition-opacity"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
          <span>Snitch</span>
        </Link>

        {/* Center: Search (desktop, when search props provided) */}
        {typeof onSearchChange === "function" && (
          <div className="hidden md:block flex-1 max-w-md mx-4">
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
                value={searchQuery || ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tees, jackets, trousers, SKU..."
                className="w-full rounded border border-[#222226] bg-[#121215] py-2 pl-10 pr-4 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/55 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Right: Actions */}
        <nav className="flex shrink-0 items-center gap-5 sm:gap-7">
          {isSeller && (
            <Link
              to="/seller/dashboard"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
            >
              Seller Studio
            </Link>
          )}

          {currentUser ? (
            <span className="inline-flex items-center gap-2 rounded border border-[#222226] bg-[#121215] px-3 py-1.5 text-xs font-medium text-[#F3F3F5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
              <span>{currentUser?.name || "Member"}</span>
            </span>
          ) : (
            <div className="flex items-center gap-4">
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
        </nav>
      </div>
    </header>
  );
};

export default StorefrontNavbar;
