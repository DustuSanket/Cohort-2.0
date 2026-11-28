import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../hooks/useAuth.js";
import { setError } from "../states/auth.slice.js";
import editorialImage from "../../../assets/snitch-editorial.jpg";
import ContinueWithGoogle from "../components/continueWithGoogle.jsx";

/**
 * Responsive registration page for Snitch.
 * Features a minimal dark editorial split layout on desktop, collapsing cleanly
 * on smaller screens, with Fullname, Email, Contact Number, Password, and an
 * interactive swipe toggle for `isSeller`.
 */
const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleRegister } = useAuth();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(setError(null));
  }, [dispatch]);
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    contact: "",
    password: "",
    isSeller: false,
  });
  const [showPassword, setShowPassword] = useState(false);

  const dragStartX = useRef(null);
  const didSwipe = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSeller = () => {
    setFormData((prev) => ({ ...prev, isSeller: !prev.isSeller }));
  };

  const handleSwitchPointerDown = (e) => {
    dragStartX.current = e.clientX;
    didSwipe.current = false;
  };

  const handleSwitchPointerMove = (e) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    if (Math.abs(deltaX) > 10) {
      didSwipe.current = true;
      setFormData((prev) => ({ ...prev, isSeller: deltaX > 0 }));
      dragStartX.current = null;
    }
  };

  const handleSwitchPointerUp = () => {
    dragStartX.current = null;
  };

  const handleSwitchClick = () => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    toggleSeller();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    const createdUser = await handleRegister(
      formData.fullname.trim(),
      formData.email.trim(),
      formData.contact.trim(),
      formData.password,
      formData.isSeller,
    );
    if (createdUser) {
      navigate(
        createdUser.role === "Seller" ? "/seller/dashboard" : "/",
        { replace: true },
      );
    }
  };

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || error?.error || error?.errors?.[0]?.msg || null;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F5] flex flex-col selection:bg-[#8EAF20] selection:text-[#0B0B0C]">
      {/* Minimal Top Navigation */}
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#222226] bg-[#0B0B0C]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-[0.22em] uppercase text-[#F3F3F5] hover:opacity-90 transition-opacity"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="h-2 w-2 rounded-full bg-[#8EAF20]" />
            <span>Snitch</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span>Back to Shop</span>
          </Link>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Panel (Desktop) */}
        <section className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative flex-col justify-between border-r border-[#222226] bg-[#121215] p-14 xl:p-20 overflow-hidden select-none">
          {/* Editorial Fashion Photography */}
          <img
            src={editorialImage}
            alt="Snitch editorial fashion lookbook"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out hover:scale-105"
          />
          {/* Atmospheric Dark Scrims for Typography Legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/65 to-[#0B0B0C]/40" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/80 via-[#0B0B0C]/35 to-transparent" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EAF20]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8EAF20]" />
              Collective // 04
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A0A0A8]">
              Est. 2024
            </span>
          </div>

          <div className="relative z-10 max-w-md my-auto py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A0A0A8] mb-4">
              Snitch Editions
            </p>
            <h2
              className="text-4xl xl:text-5xl font-bold tracking-tight leading-[1.08] text-[#F3F3F5] mb-6"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Reimagining contemporary silhouettes.
            </h2>
            <div className="h-0.5 w-12 bg-[#8EAF20] mb-6" />
            <p className="text-sm xl:text-base leading-relaxed text-[#A0A0A8]">
              Curated apparel, limited capsules, and direct studio
              releases—crafted for members and independent designers.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border border-[#222226] bg-[#0B0B0C]/70 backdrop-blur-md px-5 py-4 rounded">
            <div>
              <p className="text-sm font-medium text-[#F3F3F5]">
                Seamless Member &amp; Seller Access
              </p>
              <p className="text-xs text-[#A0A0A8] mt-0.5">
                One account for drops, orders, and storefront management
              </p>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8EAF20] border border-[#8EAF20]/30 bg-[#8EAF20]/10 px-2.5 py-1 rounded">
              Snitch ID
            </span>
          </div>
        </section>

        {/* Right Form Column */}
        <section className="lg:col-span-7 xl:col-span-6 flex items-center justify-center px-6 py-12 sm:px-12 sm:py-16 lg:px-16 xl:px-24">
          <div className="w-full max-w-md space-y-10">
            {/* Form Header */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8EAF20]">
                Create Account
              </p>
              <h1
                className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F3F5]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Join Snitch
              </h1>
              <p className="text-sm text-[#A0A0A8] leading-relaxed">
                Enter your details below for a seamless shopping and selling
                experience.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {errorMessage}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Fullname */}
              <div className="space-y-2">
                <label
                  htmlFor="fullname"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Full Name
                </label>
                <input
                  id="fullname"
                  name="fullname"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.fullname}
                  onChange={handleChange}
                  placeholder="Julian Vance"
                  className="w-full rounded border border-[#222226] bg-[#121215] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="julian@snitch.studio"
                  className="w-full rounded border border-[#222226] bg-[#121215] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
                />
              </div>

              {/* Contact Number */}
              <div className="space-y-2">
                <label
                  htmlFor="contact"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Contact Number
                </label>
                <input
                  id="contact"
                  name="contact"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full rounded border border-[#222226] bg-[#121215] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className="w-full rounded border border-[#222226] bg-[#121215] px-4 py-3.5 pr-12 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 transition-colors focus:border-[#8EAF20] focus:bg-[#18181C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 p-1.5 text-[#A0A0A8] hover:text-[#F3F3F5] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* isSeller Swipe Toggle */}
              <div
                className={`flex items-center justify-between gap-4 rounded border p-4 transition-colors ${
                  formData.isSeller
                    ? "border-[#8EAF20]/50 bg-[#8EAF20]/[0.06]"
                    : "border-[#222226] bg-[#121215]"
                }`}
              >
                <div className="space-y-1">
                  <label
                    htmlFor="is-seller-toggle"
                    className="block text-sm font-medium text-[#F3F3F5] cursor-pointer select-none"
                  >
                    Register as a Seller
                  </label>
                  <p className="text-xs text-[#A0A0A8]">
                    List your clothing collections directly on Snitch.
                  </p>
                </div>

                <button
                  id="is-seller-toggle"
                  type="button"
                  role="switch"
                  aria-checked={formData.isSeller}
                  onPointerDown={handleSwitchPointerDown}
                  onPointerMove={handleSwitchPointerMove}
                  onPointerUp={handleSwitchPointerUp}
                  onPointerCancel={handleSwitchPointerUp}
                  onClick={handleSwitchClick}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8EAF20] touch-pan-y ${
                    formData.isSeller
                      ? "border-[#8EAF20] bg-[#8EAF20]"
                      : "border-[#222226] bg-[#18181C]"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full transition-transform duration-200 ease-out ${
                      formData.isSeller
                        ? "translate-x-6 bg-[#0B0B0C]"
                        : "translate-x-1 bg-[#F3F3F5]"
                    }`}
                  />
                </button>
              </div>

              {/* Primary Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-60 disabled:cursor-not-allowed px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>
                    {loading
                      ? "Creating Account..."
                      : formData.isSeller
                        ? "Create Seller Account"
                        : "Create Account"}
                  </span>
                  {!loading && (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#222226]" />
                <span className="mx-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A8]">
                  or
                </span>
                <div className="flex-grow border-t border-[#222226]" />
              </div>

              {/* Continue with Google */}
              <ContinueWithGoogle />
            </form>

            {/* Footer Sign-in Link */}
            <div className="pt-2 text-center text-sm text-[#A0A0A8]">
              <span>Already have an account? </span>
              <Link
                to="/login"
                className="font-medium text-[#8EAF20] hover:underline underline-offset-4"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Register;
