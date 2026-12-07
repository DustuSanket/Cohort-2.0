import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../../auth/hooks/useAuth.js";
import EditProfile from "../components/EditProfile.jsx";

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatMemberSince(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

/**
 * User Profile & Account Settings page (/profile).
 */
const ProfilePage = () => {
  const navigate = useNavigate();
  const { handleLogout } = useAuth();
  const { user, loading, authChecked } = useSelector((state) => state.auth);
  const currentUser = user?.user || user;

  const isHydrating = !authChecked || (loading && !currentUser);

  const onSignOut = async () => {
    const ok = await handleLogout();
    if (ok) {
      navigate("/login", { replace: true });
    }
  };

  if (isHydrating) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
        <div className="mb-8 border-b border-[#222226] pb-5">
          <div className="h-3 w-20 animate-pulse rounded bg-[#18181C]" />
          <div className="mt-3 h-8 w-56 animate-pulse rounded bg-[#18181C]" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 h-96 animate-pulse rounded border border-[#222226] bg-[#121215]" />
          <div className="lg:col-span-8 space-y-8">
            <div className="h-80 animate-pulse rounded border border-[#222226] bg-[#121215]" />
            <div className="h-64 animate-pulse rounded border border-[#222226] bg-[#121215]" />
          </div>
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  const isGoogleLinked = Boolean(
    currentUser.isGoogleLinked || currentUser.googleId,
  );
  const hasPassword = Boolean(currentUser.hasPassword);
  const memberSince = formatMemberSince(currentUser.createdAt);
  const roleLabel = currentUser.role === "Seller" ? "Seller" : "Buyer";

  const quickLinks = [
    { label: "My Orders", to: "/orders" },
    { label: "Saved Addresses", to: "/addresses" },
    { label: "My Wishlist", to: "/wishlist" },
    ...(currentUser.role === "Seller"
      ? [{ label: "Seller Studio", to: "/seller/dashboard" }]
      : []),
  ];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 border-b border-[#222226] pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A0A0A8]">
          Account
        </p>
        <h1
          className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F3F5]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Profile &amp; Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Account Overview & Quick Navigation */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded border border-[#222226] bg-[#121215] p-6 space-y-6">
          {/* Avatar + Identity */}
          <div className="flex items-start gap-4 border-b border-[#222226] pb-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 text-base font-bold tracking-wider text-[#8EAF20]">
              {getInitials(currentUser.name)}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-[#F3F3F5]">
                  {currentUser.name}
                </h2>
                <span className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8EAF20]">
                  {roleLabel}
                </span>
              </div>
              <p className="truncate text-xs text-[#A0A0A8]">
                {currentUser.email}
              </p>
              {memberSince && (
                <p className="text-[11px] text-[#A0A0A8]/80">
                  Member since {memberSince}
                </p>
              )}
            </div>
          </div>

          {/* Connected Login Methods */}
          <div className="space-y-3 border-b border-[#222226] pb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
              Connected Login Methods
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#F3F3F5]">Google Sign-In</span>
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    isGoogleLinked
                      ? "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]"
                      : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8]"
                  }`}
                >
                  {isGoogleLinked ? "Connected" : "Not linked"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#F3F3F5]">Email &amp; Password</span>
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    hasPassword
                      ? "border-[#8EAF20]/40 bg-[#8EAF20]/10 text-[#8EAF20]"
                      : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]"
                  }`}
                >
                  {hasPassword ? "Enabled" : "Not Set"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Navigation */}
          <nav aria-label="Account quick links" className="space-y-1.5">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded border border-transparent px-3 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F3F3F5] hover:border-[#222226] hover:bg-[#0B0B0C] transition-colors"
              >
                <span>{item.label}</span>
                <span className="text-[#A0A0A8]">&rarr;</span>
              </Link>
            ))}
          </nav>

          <div className="border-t border-[#222226] pt-5">
            <button
              type="button"
              onClick={onSignOut}
              disabled={loading}
              className="w-full rounded border border-[#222226] bg-[#0B0B0C] hover:border-red-500/40 hover:text-red-300 disabled:opacity-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </aside>

        {/* Right Column: Personal Info & Security */}
        <div className="lg:col-span-8">
          <EditProfile key={currentUser._id || currentUser.id} user={currentUser} />
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
