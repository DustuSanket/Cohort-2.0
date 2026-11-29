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
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

/**
 * Seller Inventory page displaying all products owned by the seller.
 * Includes status/category filtering, sorting (Newest, Oldest, A->Z, Z->A,
 * Stock Max->Min, Stock Min->Max), and Edit links on every product.
 */
const SellerInventory = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFilter = searchParams.get("category") || "";

  const { handleGetSellerInventory } = useProduct();
  const { sellerInventory, loading, error } = useSelector(
    (state) => state.product,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    handleGetSellerInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inventory = useMemo(
    () => extractProductList(sellerInventory),
    [sellerInventory],
  );

  const filteredAndSortedInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catParam = categoryFilter.trim().toLowerCase();

    const filtered = inventory.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.sku?.toLowerCase().includes(q);
      const matchesCategory =
        !catParam ||
        (typeof item.category === "string"
          ? item.category.toLowerCase() === catParam
          : item.category?._id?.toLowerCase() === catParam ||
            item.category?.slug?.toLowerCase() === catParam ||
            item.category?.title?.toLowerCase() === catParam ||
            item.category?.name?.toLowerCase() === catParam);
      return matchesStatus && matchesSearch && matchesCategory;
    });

    const sorted = [...filtered];
    if (sortBy === "newest") {
      sorted.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    } else if (sortBy === "oldest") {
      sorted.sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      );
    } else if (sortBy === "az") {
      sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    } else if (sortBy === "za") {
      sorted.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
    } else if (sortBy === "stock-max") {
      sorted.sort((a, b) => (b.stock?.inStock ?? 0) - (a.stock?.inStock ?? 0));
    } else if (sortBy === "stock-min") {
      sorted.sort((a, b) => (a.stock?.inStock ?? 0) - (b.stock?.inStock ?? 0));
    }

    return sorted;
  }, [inventory, searchQuery, statusFilter, categoryFilter, sortBy]);

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || error?.errors?.[0]?.msg || null;

  return (
    <SellerShell
      title="Seller Inventory"
      subtitle="View and manage all products in your catalog."
      action={
        <Link
          to="/seller/create-product"
          className="inline-flex items-center gap-2 rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
        >
          <span>+ Create Product</span>
        </Link>
      }
    >
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "listed", "unlisted"].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  active
                    ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                    : "border-[#222226] bg-[#121215] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                {status}
              </button>
            );
          })}

          {categoryFilter && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="rounded border border-[#8EAF20]/50 bg-[#8EAF20]/10 px-3 py-2 text-xs font-semibold text-[#8EAF20] hover:bg-[#8EAF20]/20 transition-colors cursor-pointer"
            >
              Category: {categoryFilter} &times;
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            aria-label="Sort inventory"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded border border-[#222226] bg-[#121215] px-3.5 py-2.5 text-xs font-medium text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none cursor-pointer"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="az">Name: A &rarr; Z</option>
            <option value="za">Name: Z &rarr; A</option>
            <option value="stock-max">Stock: Max &rarr; Min</option>
            <option value="stock-min">Stock: Min &rarr; Max</option>
          </select>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title or SKU..."
            className="w-full sm:w-64 rounded border border-[#222226] bg-[#121215] px-4 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/50 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {loading ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading inventory...
        </div>
      ) : filteredAndSortedInventory.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-6 py-16 text-center space-y-4">
          <p className="text-base font-medium text-[#F3F3F5]">
            No products in inventory
          </p>
          <p className="text-sm text-[#A0A0A8]">
            {searchQuery || statusFilter !== "all" || categoryFilter
              ? "No products match your current filter."
              : "Add your first garment to start selling on Snitch."}
          </p>
          <Link
            to="/seller/create-product"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Create Product
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded border border-[#222226] bg-[#121215]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#222226] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222226] text-sm">
                {filteredAndSortedInventory.map((item) => {
                  const currency = item.price?.currency || "INR";
                  const inStock = item.stock?.inStock ?? 0;
                  const reserved = item.stock?.reserved ?? 0;
                  const thumb = item.images?.[0]?.url;
                  const variants = item.variants || [];
                  const uniqueColors = Array.from(
                    new Map(
                      variants.map((v) => [
                        (v.color?.name || "Standard").toLowerCase(),
                        { name: v.color?.name || "Standard", hex: v.color?.hex || "#000000" },
                      ]),
                    ).values(),
                  );

                  return (
                    <tr
                      key={item._id || item.sku}
                      className="hover:bg-[#18181C]/60 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded border border-[#222226] bg-[#18181C]">
                            {thumb ? (
                              <img
                                src={getOptimizedImageUrl(thumb, 160)}
                                alt={item.title}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <Link
                              to={`/seller/product/${item.slug || item._id}`}
                              className="font-medium text-[#F3F3F5] hover:text-[#8EAF20] transition-colors line-clamp-1"
                            >
                              {item.title}
                            </Link>
                            {variants.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A0A0A8]">
                                <span>
                                  {variants.length}{" "}
                                  {variants.length === 1 ? "variant" : "variants"}
                                </span>
                                <span className="flex items-center gap-1">
                                  {uniqueColors.map((clr) => (
                                    <span
                                      key={clr.name}
                                      title={clr.name}
                                      className="h-2.5 w-2.5 rounded-full border border-white/20"
                                      style={{ backgroundColor: clr.hex }}
                                    />
                                  ))}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-[#A0A0A8]">
                        {item.sku || "—"}
                      </td>
                      <td className="px-6 py-4 text-[#A0A0A8]">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-[#F3F3F5]">
                          {formatPrice(
                            item.price?.discountedPrice ?? item.price?.basePrice,
                            currency,
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={
                            inStock <= 15
                              ? "text-[#8EAF20] font-medium"
                              : "text-[#F3F3F5]"
                          }
                        >
                          {inStock}
                        </span>
                        {reserved > 0 && (
                          <span className="ml-1.5 text-xs text-[#A0A0A8]">
                            ({reserved} reserved)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            item.status === "listed"
                              ? "bg-[#8EAF20]/15 text-[#8EAF20] border border-[#8EAF20]/30"
                              : "bg-[#18181C] text-[#A0A0A8] border border-[#222226]"
                          }`}
                        >
                          {item.status || "unlisted"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/seller/edit-product/${item.slug || item._id}/variants`}
                            className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-[#8EAF20] transition-colors"
                          >
                            Variants
                          </Link>
                          <Link
                            to={`/seller/edit-product/${item.slug || item._id}`}
                            className="inline-flex rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] hover:text-[#8EAF20] transition-colors"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-4">
            {filteredAndSortedInventory.map((item) => {
              const currency = item.price?.currency || "INR";
              const inStock = item.stock?.inStock ?? 0;
              return (
                <div
                  key={item._id || item.sku}
                  className="rounded border border-[#222226] bg-[#121215] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/seller/product/${item.slug || item._id}`}
                        className="text-base font-medium text-[#F3F3F5] hover:text-[#8EAF20]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#A0A0A8] mt-0.5">
                        {item.sku} • {getCategoryLabel(item.category)}
                      </p>
                    </div>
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
                  <div className="flex items-center justify-between border-t border-[#222226] pt-3 text-sm">
                    <span className="font-medium text-[#F3F3F5]">
                      {formatPrice(
                        item.price?.discountedPrice ?? item.price?.basePrice,
                        currency,
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#A0A0A8]">
                        Stock:{" "}
                        <strong className="text-[#F3F3F5]">{inStock}</strong>
                      </span>
                      <Link
                        to={`/seller/edit-product/${item.slug || item._id}/variants`}
                        className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#A0A0A8] hover:text-[#8EAF20]"
                      >
                        Variants
                      </Link>
                      <Link
                        to={`/seller/edit-product/${item.slug || item._id}`}
                        className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#F3F3F5] hover:text-[#8EAF20]"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </SellerShell>
  );
};

export default SellerInventory;
