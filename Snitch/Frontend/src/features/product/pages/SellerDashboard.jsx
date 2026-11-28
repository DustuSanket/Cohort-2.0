import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct.js";
import SellerShell from "../components/SellerShell.jsx";
import {
  extractProductList,
  formatPrice,
  getCategoryLabel,
} from "../utils/formatPrice.js";

const TAB_TITLES = {
  overview: {
    title: "Seller Dashboard",
    subtitle: "Monitor your catalog, orders, returns, and payouts in one place.",
  },
  categories: {
    title: "Categories",
    subtitle: "Organize your apparel collections across Snitch.",
  },
  orders: {
    title: "Received Orders",
    subtitle: "Track incoming customer orders and fulfillment status.",
  },
  returns: {
    title: "Returns",
    subtitle: "Review return requests and restock updates.",
  },
  payments: {
    title: "Payments & Payouts",
    subtitle: "View settled earnings and upcoming disbursements.",
  },
};

const SellerDashboard = () => {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const { handleGetSellerInventory } = useProduct();
  const { sellerInventory, loading } = useSelector((state) => state.product);

  const [customCategories, setCustomCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");

  useEffect(() => {
    handleGetSellerInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inventory = useMemo(
    () => extractProductList(sellerInventory),
    [sellerInventory],
  );

  const stats = useMemo(() => {
    const listedCount = inventory.filter((p) => p.status === "listed").length;
    const unlistedCount = inventory.filter((p) => p.status !== "listed").length;
    const lowStockCount = inventory.filter(
      (p) => (p.stock?.inStock ?? 0) > 0 && (p.stock?.inStock ?? 0) <= 15,
    ).length;
    return {
      total: inventory.length,
      listed: listedCount,
      unlisted: unlistedCount,
      lowStock: lowStockCount,
    };
  }, [inventory]);

  const derivedCategories = useMemo(() => {
    const map = new Map();
    inventory.forEach((p) => {
      const label = getCategoryLabel(p.category);
      map.set(label, (map.get(label) || 0) + 1);
    });
    customCategories.forEach((cat) => {
      if (!map.has(cat)) map.set(cat, 0);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [inventory, customCategories]);

  const handleAddCategory = (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (!customCategories.includes(trimmed)) {
      setCustomCategories((prev) => [...prev, trimmed]);
    }
    setNewCategoryName("");
  };

  const headerMeta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <SellerShell
      title={headerMeta.title}
      subtitle={headerMeta.subtitle}
      action={
        <Link
          to="/seller/create-product"
          className="inline-flex items-center gap-2 rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
        >
          <span>+ Create Product</span>
        </Link>
      }
    >
      {activeTab === "overview" && (
        <div className="space-y-10">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Total Products
              </p>
              <p className="text-3xl font-bold text-[#F3F3F5]">
                {loading ? "—" : stats.total}
              </p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Listed Live
              </p>
              <p className="text-3xl font-bold text-[#8EAF20]">
                {loading ? "—" : stats.listed}
              </p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Unlisted Drafts
              </p>
              <p className="text-3xl font-bold text-[#F3F3F5]">
                {loading ? "—" : stats.unlisted}
              </p>
            </div>

            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Low Stock (&le; 15)
              </p>
              <p className="text-3xl font-bold text-[#F3F3F5]">
                {loading ? "—" : stats.lowStock}
              </p>
            </div>
          </div>

          {/* Quick Sections Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/seller/inventory"
              className="rounded border border-[#222226] bg-[#121215] p-6 space-y-3 hover:border-[#8EAF20]/60 transition-colors"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20]">
                Inventory
              </p>
              <p className="text-base font-medium text-[#F3F3F5]">
                Manage Stock &amp; Listings
              </p>
              <p className="text-sm text-[#A0A0A8]">
                Inspect SKU counts, pricing, and listed status across all items.
              </p>
            </Link>

            <Link
              to="/seller/dashboard?tab=orders"
              className="rounded border border-[#222226] bg-[#121215] p-6 space-y-3 hover:border-[#8EAF20]/60 transition-colors"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20]">
                Received Orders
              </p>
              <p className="text-base font-medium text-[#F3F3F5]">
                Fulfillment Queue
              </p>
              <p className="text-sm text-[#A0A0A8]">
                Review incoming orders, shipping labels, and dispatch status.
              </p>
            </Link>

            <Link
              to="/seller/dashboard?tab=payments"
              className="rounded border border-[#222226] bg-[#121215] p-6 space-y-3 hover:border-[#8EAF20]/60 transition-colors"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8EAF20]">
                Payments
              </p>
              <p className="text-base font-medium text-[#F3F3F5]">
                Payouts &amp; Settlements
              </p>
              <p className="text-sm text-[#A0A0A8]">
                Track cleared balances, pending payouts, and fee statements.
              </p>
            </Link>
          </div>

          {/* Recent Products */}
          <div className="rounded border border-[#222226] bg-[#121215] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#222226] px-6 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
                Recent Inventory
              </h2>
              <Link
                to="/seller/inventory"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline"
              >
                View All
              </Link>
            </div>

            {inventory.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#A0A0A8]">
                No products created yet.{" "}
                <Link
                  to="/seller/create-product"
                  className="text-[#8EAF20] font-medium hover:underline"
                >
                  Create your first product
                </Link>
                .
              </div>
            ) : (
              <div className="divide-y divide-[#222226]">
                {inventory.slice(0, 5).map((item) => (
                  <div
                    key={item._id || item.sku}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F3F3F5] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#A0A0A8]">
                        {item.sku} • {item.stock?.inStock ?? 0} in stock
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-sm font-medium text-[#F3F3F5]">
                        {formatPrice(
                          item.price?.discountedPrice ?? item.price?.basePrice,
                          item.price?.currency || "INR",
                        )}
                      </span>
                      <span
                        className={`rounded px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          item.status === "listed"
                            ? "bg-[#8EAF20]/15 text-[#8EAF20] border border-[#8EAF20]/30"
                            : "bg-[#18181C] text-[#A0A0A8] border border-[#222226]"
                        }`}
                      >
                        {item.status || "unlisted"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "categories" && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddCategory}
            className="flex flex-col sm:flex-row gap-3 rounded border border-[#222226] bg-[#121215] p-5"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name (e.g. Outerwear)"
              className="flex-1 rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/50 focus:border-[#8EAF20] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {derivedCategories.length === 0 ? (
              <div className="col-span-full rounded border border-[#222226] bg-[#121215] p-10 text-center text-sm text-[#A0A0A8]">
                No categories found yet. Add one above or create a product.
              </div>
            ) : (
              derivedCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between rounded border border-[#222226] bg-[#121215] p-5"
                >
                  <span className="text-sm font-medium text-[#F3F3F5]">
                    {cat.name}
                  </span>
                  <span className="text-xs text-[#A0A0A8]">
                    {cat.count} {cat.count === 1 ? "item" : "items"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#F3F3F5]">
            No received orders yet
          </p>
          <p className="text-sm text-[#A0A0A8] max-w-md mx-auto">
            Incoming customer orders for your listed garments will appear here
            with fulfillment status and shipping details.
          </p>
        </div>
      )}

      {activeTab === "returns" && (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#F3F3F5]">
            No active return requests
          </p>
          <p className="text-sm text-[#A0A0A8] max-w-md mx-auto">
            Customer return requests and quality inspection statuses will be
            tracked here.
          </p>
        </div>
      )}

      {activeTab === "payments" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Available Balance
              </p>
              <p className="text-2xl font-bold text-[#8EAF20]">
                {formatPrice(0, "INR")}
              </p>
            </div>
            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Pending Settlement
              </p>
              <p className="text-2xl font-bold text-[#F3F3F5]">
                {formatPrice(0, "INR")}
              </p>
            </div>
            <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                Total Paid Out
              </p>
              <p className="text-2xl font-bold text-[#F3F3F5]">
                {formatPrice(0, "INR")}
              </p>
            </div>
          </div>

          <div className="rounded border border-[#222226] bg-[#121215] p-10 text-center text-sm text-[#A0A0A8]">
            Payout transactions will appear here once orders are settled.
          </div>
        </div>
      )}
    </SellerShell>
  );
};

export default SellerDashboard;
