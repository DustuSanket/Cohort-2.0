import { useState } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "../../auth/hooks/useAuth.js";

function extractFieldError(error, fieldName) {
  if (!error || !Array.isArray(error.errors)) return null;
  const match = error.errors.find((e) => e?.field === fieldName);
  return match?.message || match?.msg || null;
}

function extractGeneralError(error) {
  if (!error) return null;
  if (typeof error === "string") return error;
  return error.message || error.error || error.errors?.[0]?.msg || null;
}

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.828M9.878 5.08A9.956 9.956 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-4.132 5.411M6.228 6.228A9.967 9.967 0 002.458 12c1.274 4.057 5.065 7 9.542 7 1.61 0 3.13-.38 4.478-1.055"
      />
    </svg>
  );
}

/**
 * Right-column settings cards for Personal Information and Security & Password.
 */
const EditProfile = ({ user }) => {
  const { handleUpdateProfile, handleSetOrUpdatePassword } = useAuth();
  const { loading, error } = useSelector((state) => state.auth);

  const savedName = user?.name || "";
  const savedContact = user?.contact ? String(user.contact) : "";
  const isGoogleAccount = Boolean(user?.isGoogleLinked || user?.googleId);
  const hasPassword = Boolean(user?.hasPassword);

  const [name, setName] = useState(savedName);
  const [contact, setContact] = useState(savedContact);
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileClientErrors, setProfileClientErrors] = useState({});
  const [activeSection, setActiveSection] = useState(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordClientErrors, setPasswordClientErrors] = useState({});

  const trimmedName = name.trim();
  const trimmedContact = contact.trim();
  const isProfileDirty =
    trimmedName !== savedName.trim() || trimmedContact !== savedContact.trim();

  const reduxNameError =
    activeSection === "profile" ? extractFieldError(error, "name") : null;
  const reduxContactError =
    activeSection === "profile" ? extractFieldError(error, "contact") : null;
  const reduxProfileBanner =
    activeSection === "profile" && !reduxNameError && !reduxContactError
      ? extractGeneralError(error)
      : null;

  const reduxCurrentPwError =
    activeSection === "password"
      ? extractFieldError(error, "currentPassword")
      : null;
  const reduxNewPwError =
    activeSection === "password" ? extractFieldError(error, "newPassword") : null;
  const reduxConfirmPwError =
    activeSection === "password"
      ? extractFieldError(error, "confirmPassword")
      : null;
  const reduxPasswordBanner =
    activeSection === "password" &&
    !reduxCurrentPwError &&
    !reduxNewPwError &&
    !reduxConfirmPwError
      ? extractGeneralError(error)
      : null;

  const onSubmitProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess("");
    const nextErrors = {};

    if (trimmedName.length < 3) {
      nextErrors.name = "Full name must be at least 3 characters.";
    }

    const contactOptional = isGoogleAccount && !savedContact;
    if (trimmedContact) {
      if (!/^\d{10}$/.test(trimmedContact)) {
        nextErrors.contact = "Enter a valid 10-digit mobile number.";
      }
    } else if (!contactOptional) {
      nextErrors.contact = "Mobile number is required.";
    }

    setProfileClientErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setActiveSection("profile");
    setProfileSubmitting(true);
    const updated = await handleUpdateProfile(trimmedName, trimmedContact);
    setProfileSubmitting(false);

    if (updated) {
      setProfileSuccess("Profile updated successfully.");
    }
  };

  const onSubmitPassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess("");
    const nextErrors = {};

    if (hasPassword && !currentPassword) {
      nextErrors.currentPassword = "Current password is required.";
    }
    if (!newPassword || newPassword.length < 6) {
      nextErrors.newPassword = "New password must be at least 6 characters.";
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setPasswordClientErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setActiveSection("password");
    setPasswordSubmitting(true);
    const result = await handleSetOrUpdatePassword(
      hasPassword ? currentPassword : "",
      newPassword,
      confirmPassword,
    );
    setPasswordSubmitting(false);

    if (result) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setPasswordSuccess(result.message || "Password updated successfully.");
    }
  };

  const nameError = profileClientErrors.name || reduxNameError;
  const contactError = profileClientErrors.contact || reduxContactError;
  const currentPwError =
    passwordClientErrors.currentPassword || reduxCurrentPwError;
  const newPwError = passwordClientErrors.newPassword || reduxNewPwError;
  const confirmPwError =
    passwordClientErrors.confirmPassword || reduxConfirmPwError;

  return (
    <div className="space-y-8">
      {/* Personal Information Card */}
      <section className="rounded border border-[#222226] bg-[#121215] p-6 sm:p-8">
        <div className="border-b border-[#222226] pb-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
            Personal Information
          </h2>
          <p className="mt-1 text-xs text-[#A0A0A8]">
            Update your name and contact details.
          </p>
        </div>

        <form onSubmit={onSubmitProfile} className="mt-6 space-y-5">
          {reduxProfileBanner && (
            <div
              role="alert"
              className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              {reduxProfileBanner}
            </div>
          )}

          {profileSuccess && (
            <div
              role="status"
              className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-4 py-3 text-xs font-medium text-[#8EAF20]"
            >
              {profileSuccess}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="profile-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setProfileSuccess("");
                setProfileClientErrors((prev) => ({ ...prev, name: null }));
                setName(e.target.value);
              }}
              placeholder="Enter your full name"
              className={`w-full rounded border bg-[#0B0B0C] px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:outline-none ${
                nameError
                  ? "border-red-500/60 focus:border-red-400"
                  : "border-[#222226] focus:border-[#8EAF20]"
              }`}
            />
            {nameError && <p className="text-xs text-red-300">{nameError}</p>}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="profile-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Email Address
            </label>
            <div className="relative">
              <input
                id="profile-email"
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full rounded border border-[#222226] bg-[#0B0B0C]/60 px-4 py-3 pr-10 text-sm text-[#A0A0A8] cursor-not-allowed"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A0A0A8]/70"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 11V7a4 4 0 118 0v4"
                  />
                </svg>
              </span>
            </div>
            <p className="text-[11px] text-[#A0A0A8]/80">
              Email address cannot be changed
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="profile-contact"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
            >
              Mobile Number
            </label>
            <div
              className={`flex items-center rounded border bg-[#0B0B0C] focus-within:border-[#8EAF20] ${
                contactError ? "border-red-500/60" : "border-[#222226]"
              }`}
            >
              <span className="border-r border-[#222226] px-3.5 py-3 text-sm font-medium text-[#A0A0A8]">
                +91
              </span>
              <input
                id="profile-contact"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={contact}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setProfileSuccess("");
                  setProfileClientErrors((prev) => ({ ...prev, contact: null }));
                  setContact(digits);
                }}
                placeholder="Add 10-digit mobile number"
                className="w-full bg-transparent px-4 py-3 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:outline-none"
              />
            </div>
            {contactError && (
              <p className="text-xs text-red-300">{contactError}</p>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={!isProfileDirty || profileSubmitting || loading}
              className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              {profileSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Security & Password Card */}
      <section className="rounded border border-[#222226] bg-[#121215] p-6 sm:p-8">
        <div className="border-b border-[#222226] pb-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
            {hasPassword ? "Change Password" : "Set Account Password"}
          </h2>
          {!hasPassword && (
            <div className="mt-3 rounded border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-3 text-xs text-[#FCD34D]">
              You signed in with Google. Set a password below to also log in
              using your email or mobile number.
            </div>
          )}
        </div>

        <form onSubmit={onSubmitPassword} className="mt-6 space-y-5">
          {reduxPasswordBanner && (
            <div
              role="alert"
              className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              {reduxPasswordBanner}
            </div>
          )}

          {passwordSuccess && (
            <div
              role="status"
              className="rounded border border-[#8EAF20]/40 bg-[#8EAF20]/10 px-4 py-3 text-xs font-medium text-[#8EAF20]"
            >
              {passwordSuccess}
            </div>
          )}

          {hasPassword && (
            <div className="space-y-2">
              <label
                htmlFor="current-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Current Password
              </label>
              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => {
                    setPasswordSuccess("");
                    setPasswordClientErrors((prev) => ({
                      ...prev,
                      currentPassword: null,
                    }));
                    setCurrentPassword(e.target.value);
                  }}
                  placeholder="Enter current password"
                  className={`w-full rounded border bg-[#0B0B0C] px-4 py-3 pr-11 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:outline-none ${
                    currentPwError
                      ? "border-red-500/60 focus:border-red-400"
                      : "border-[#222226] focus:border-[#8EAF20]"
                  }`}
                />
                <button
                  type="button"
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
                >
                  <EyeIcon open={showCurrent} />
                </button>
              </div>
              {currentPwError && (
                <p className="text-xs text-red-300">{currentPwError}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="new-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setPasswordSuccess("");
                    setPasswordClientErrors((prev) => ({
                      ...prev,
                      newPassword: null,
                    }));
                    setNewPassword(e.target.value);
                  }}
                  placeholder="Minimum 6 characters"
                  className={`w-full rounded border bg-[#0B0B0C] px-4 py-3 pr-11 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:outline-none ${
                    newPwError
                      ? "border-red-500/60 focus:border-red-400"
                      : "border-[#222226] focus:border-[#8EAF20]"
                  }`}
                />
                <button
                  type="button"
                  aria-label={showNew ? "Hide password" : "Show password"}
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
                >
                  <EyeIcon open={showNew} />
                </button>
              </div>
              {newPwError && (
                <p className="text-xs text-red-300">{newPwError}</p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirm-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setPasswordSuccess("");
                    setPasswordClientErrors((prev) => ({
                      ...prev,
                      confirmPassword: null,
                    }));
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="Re-enter new password"
                  className={`w-full rounded border bg-[#0B0B0C] px-4 py-3 pr-11 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:outline-none ${
                    confirmPwError
                      ? "border-red-500/60 focus:border-red-400"
                      : "border-[#222226] focus:border-[#8EAF20]"
                  }`}
                />
                <button
                  type="button"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
              {confirmPwError && (
                <p className="text-xs text-red-300">{confirmPwError}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={passwordSubmitting || loading}
              className="rounded border border-[#8EAF20] bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-45 disabled:cursor-not-allowed px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
            >
              {passwordSubmitting
                ? "Updating..."
                : hasPassword
                  ? "Update Password"
                  : "Set Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default EditProfile;
