import { Link, useLocation } from "react-router";
import { useSelector } from "react-redux";

const NAV_ITEMS = [
  { label: "Overview", to: "/seller/dashboard", tab: "overview" },
  { label: "Inventory", to: "/seller/inventory", tab: "inventory" },
  { label: "Create Product", to: "/seller/create-product", tab: "create" },
  { label: "Categories", to: "/seller/categories", tab: "categories" },
  { label: "Orders & Refunds", to: "/seller/orders", tab: "orders" },
  { label: "Reviews", to: "/seller/reviews", tab: "reviews" },
  { label: "Payments", to: "/seller/payments", tab: "payments" },
];

/**
 * Shared responsive shell for Seller Studio pages.
 * Flat obsidian surfaces with 1px hairline borders and zero gradients.
 */
const SellerShell = ({ title, subtitle, action, children }) => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentTab = params.get("tab");

  const sellerOrders = useSelector((state) => state.order.sellerOrders) || [];
  const { reviews, pagination } = useSelector((state) => state.review);

  const pendingOrderItemsCount = sellerOrders.reduce((count, order) => {
    const items = order?.items || [];
    const activeInOrder = items.filter((it) =>
      ["pending", "confirmed", "packed"].includes(
        (it.status || order.orderStatus || "").toLowerCase(),
      ),
    ).length;
    return count + activeInOrder;
  }, 0);

  const reviewCount =
    typeof pagination?.total === "number"
      ? pagination.total
      : (reviews || []).length;

  const getBadge = (tab) => {
    if (tab === "orders" && pendingOrderItemsCount > 0) {
      return pendingOrderItemsCount;
    }
    if (tab === "reviews" && reviewCount > 0) {
      return reviewCount;
    }
    return null;
  };

  const isItemActive = (item) => {
    if (location.pathname === "/seller/inventory") {
      return item.tab === "inventory";
    }
    if (location.pathname === "/seller/create-product") {
      return item.tab === "create";
    }
    if (location.pathname.startsWith("/seller/categories")) {
      return item.tab === "categories";
    }
    if (location.pathname.startsWith("/seller/orders")) {
      return item.tab === "orders";
    }
    if (location.pathname.startsWith("/seller/reviews")) {
      return item.tab === "reviews";
    }
    if (location.pathname.startsWith("/seller/payments")) {
      return item.tab === "payments";
    }
    if (location.pathname === "/seller/dashboard") {
      if (!currentTab) return item.tab === "overview";
      return item.tab === currentTab;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#222226] bg-[#0B0B0C]/90 backdrop-blur-xl">
        <div className="flex h-full items-center justify-between px-6 sm:px-10 lg:px-12">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5] hover:opacity-90 transition-opacity"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
              <span>Snitch</span>
            </Link>
            <span className="hidden sm:inline-block text-xs text-[#222226]">
              /
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
              Seller Studio
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
            >
              View Storefront
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Desktop Sidebar (Sticky below top header) */}
        <aside className="hidden lg:flex lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto border-r border-[#222226] bg-[#121215] px-5 py-8">
          <p className="px-3 mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A0A0A8]">
            Workspace
          </p>
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              const badge = getBadge(item.tab);
              return (
                <Link
                  key={item.tab}
                  to={item.to}
                  className={`flex items-center justify-between rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#8EAF20]/10 text-[#8EAF20] border border-[#8EAF20]/30"
                      : "text-[#A0A0A8] hover:bg-[#18181C] hover:text-[#F3F3F5] border border-transparent"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="flex items-center gap-2">
                    {badge !== null && (
                      <span className="rounded bg-[#8EAF20] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0B0C]">
                        {badge}
                      </span>
                    )}
                    {active && badge === null && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile & Tablet Horizontal Nav */}
        <div className="lg:hidden no-scrollbar border-b border-[#222226] bg-[#121215] px-4 py-3 overflow-x-auto">
          <nav className="flex items-center gap-2 min-w-max">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              const badge = getBadge(item.tab);
              return (
                <Link
                  key={item.tab}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? "bg-[#8EAF20] text-[#0B0B0C]"
                      : "border border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
                  }`}
                >
                  <span>{item.label}</span>
                  {badge !== null && <span>({badge})</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <main className="flex-1 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#222226] pb-8">
              <div className="space-y-2">
                <h1
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F3F5]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-[#A0A0A8]">{subtitle}</p>
                )}
              </div>
              {action && <div className="shrink-0">{action}</div>}
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SellerShell;
