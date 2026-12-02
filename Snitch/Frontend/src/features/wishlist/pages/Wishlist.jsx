import { useEffect } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useWishlist } from "../hooks/useWishlist.js";
import { formatPrice } from "../../product/utils/formatPrice.js";
import { getOptimizedImageUrl } from "../../product/utils/imageOptimization.js";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

function formatSizeText(size) {
  const label = size?.label || "FREE";
  const inches = Number(size?.inches || 0);
  return inches > 0 ? `${label} (${inches})` : label;
}

/**
 * Wishlist page (/wishlist).
 * Displays saved items with Move to Bag, Remove, stock/listing status, and empty state.
 */
const Wishlist = () => {
  const {
    handleGetWishlist,
    handleMoveToCart,
    handleRemoveWishlistItem,
  } = useWishlist();

  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const { items, loading, togglingId, error } = useSelector(
    (state) => state.wishlist,
  );

  const validItems = (items || []).filter((i) => i && i._id && i.product);

  useEffect(() => {
    if (currentUser) {
      handleGetWishlist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id || currentUser?.id]);

  const errorMessage = extractExactError(error);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 flex items-baseline justify-between border-b border-[#222226] pb-5">
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F3F5]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Wishlist
        </h1>
        {validItems.length > 0 && (
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
            {validItems.length} {validItems.length === 1 ? "Item" : "Items"}
          </span>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-8 rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {!currentUser ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
          <p className="text-base font-medium text-[#F3F3F5]">
            Sign in to view your wishlist
          </p>
          <Link
            to="/login"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Sign In
          </Link>
        </div>
      ) : loading && validItems.length === 0 ? (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded border border-[#222226] bg-[#121215] overflow-hidden animate-pulse"
            >
              <div className="aspect-[3/4] w-full bg-[#18181C]" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-3/4 rounded bg-[#18181C]" />
                <div className="h-4 w-1/2 rounded bg-[#18181C]" />
              </div>
            </div>
          ))}
        </div>
      ) : validItems.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] px-8 py-20 text-center space-y-4">
          <p className="text-base font-medium text-[#F3F3F5]">
            Your wishlist is empty
          </p>
          <Link
            to="/"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {validItems.map((item) => {
            const thumbUrl =
              item.variant?.images?.[0]?.url ||
              item.product?.images?.[0]?.url ||
              "";
            const availableStock =
              (item.variant?.stock?.inStock ?? 0) -
              (item.variant?.stock?.reserved || 0);
            const isOutOfStock =
              availableStock <= 0 || item.product?.status !== "listed";
            const isBusy = togglingId === item._id;

            const priceObj = item.variant?.price || {};
            const currency = priceObj.currency || "INR";
            const basePrice = priceObj.basePrice;
            const discountedPrice = priceObj.discountedPrice;
            const hasDiscount =
              basePrice !== undefined &&
              discountedPrice !== undefined &&
              Number(discountedPrice) < Number(basePrice);

            return (
              <div
                key={item._id}
                className="flex flex-col rounded border border-[#222226] bg-[#121215] overflow-hidden"
              >
                <Link
                  to={`/product/${item.product?.slug || ""}`}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#18181C]"
                >
                  {thumbUrl ? (
                    <img
                      src={getOptimizedImageUrl(thumbUrl, 600)}
                      alt={item.product?.title || "Product"}
                      className={`h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03] ${
                        isOutOfStock ? "opacity-55" : ""
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-wider text-[#A0A0A8]/50">
                      No Image
                    </div>
                  )}

                  {isOutOfStock && (
                    <span className="absolute left-3 top-3 rounded border border-red-500/30 bg-[#0B0B0C]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-red-300">
                      Out of Stock
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <Link
                      to={`/product/${item.product?.slug || ""}`}
                      className="block text-base font-medium text-[#F3F3F5] hover:text-[#8EAF20] transition-colors line-clamp-1"
                    >
                      {item.product?.title || "Product"}
                    </Link>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A0A0A8]">
                      {item.variant?.color && (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/25"
                            style={{
                              backgroundColor:
                                item.variant.color.hex || "#000000",
                            }}
                          />
                          <span>{item.variant.color.name || "Standard"}</span>
                        </span>
                      )}
                      <span>&bull;</span>
                      <span>{formatSizeText(item.variant?.size)}</span>
                    </div>

                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-sm font-semibold text-[#F3F3F5]">
                        {formatPrice(
                          hasDiscount ? discountedPrice : basePrice,
                          currency,
                        )}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-[#A0A0A8] line-through">
                          {formatPrice(basePrice, currency)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#222226]">
                    <button
                      type="button"
                      disabled={isBusy || isOutOfStock}
                      onClick={() => handleMoveToCart(item._id)}
                      className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] transition-colors cursor-pointer"
                    >
                      {isBusy ? "Moving..." : "Move to Bag"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveWishlistItem(item._id)}
                      className="w-full rounded border border-[#222226] bg-[#0B0B0C] hover:border-red-500/40 hover:text-red-300 disabled:opacity-45 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default Wishlist;
