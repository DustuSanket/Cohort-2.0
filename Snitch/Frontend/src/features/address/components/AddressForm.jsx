import { useState } from "react";

const ADDRESS_TYPES = ["home", "work", "other"];

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * Reusable Add / Edit Address form with Indian 10-digit phone & 6-digit pincode validation.
 */
const AddressForm = ({
  initialValues = null,
  submitting = false,
  apiError = null,
  submitLabel = "Save Address",
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState(() => ({
    fullName: initialValues?.fullName || "",
    phone: initialValues?.phone || "",
    addressLine1: initialValues?.addressLine1 || "",
    addressLine2: initialValues?.addressLine2 || "",
    city: initialValues?.city || "",
    state: initialValues?.state || "",
    pincode: initialValues?.pincode || "",
    country: initialValues?.country || "India",
    addressType: initialValues?.addressType || "home",
    isDefault: Boolean(initialValues?.isDefault),
  }));

  const [localError, setLocalError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLocalError(null);
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanPhone = formData.phone.trim();
    const cleanPincode = formData.pincode.trim();

    if (!formData.fullName.trim()) {
      setLocalError("Full name is required.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setLocalError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!formData.addressLine1.trim()) {
      setLocalError("Address Line 1 is required.");
      return;
    }
    if (!formData.city.trim() || !formData.state.trim()) {
      setLocalError("City and state are required.");
      return;
    }
    if (!/^\d{6}$/.test(cleanPincode)) {
      setLocalError("Enter a valid 6-digit Indian pincode.");
      return;
    }

    setLocalError(null);
    await onSubmit({
      fullName: formData.fullName.trim(),
      phone: cleanPhone,
      addressLine1: formData.addressLine1.trim(),
      addressLine2: formData.addressLine2.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: cleanPincode,
      country: formData.country.trim() || "India",
      addressType: formData.addressType,
      isDefault: formData.isDefault,
    });
  };

  const activeError = localError || extractExactError(apiError);

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      {activeError && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {activeError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-fullName"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Full Name
          </label>
          <input
            id="addr-fullName"
            name="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Sanket Roy"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-phone"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Mobile Number
          </label>
          <input
            id="addr-phone"
            name="phone"
            type="tel"
            required
            maxLength={10}
            value={formData.phone}
            onChange={handleChange}
            placeholder="9876543210"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="addr-line1"
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
        >
          Address Line 1
        </label>
        <input
          id="addr-line1"
          name="addressLine1"
          type="text"
          required
          value={formData.addressLine1}
          onChange={handleChange}
          placeholder="House no., Street, Locality"
          className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="addr-line2"
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
        >
          Address Line 2 (Optional)
        </label>
        <input
          id="addr-line2"
          name="addressLine2"
          type="text"
          value={formData.addressLine2}
          onChange={handleChange}
          placeholder="Landmark, Apartment"
          className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-city"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            City
          </label>
          <input
            id="addr-city"
            name="city"
            type="text"
            required
            value={formData.city}
            onChange={handleChange}
            placeholder="Krishnanagar"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-state"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            State
          </label>
          <input
            id="addr-state"
            name="state"
            type="text"
            required
            value={formData.state}
            onChange={handleChange}
            placeholder="West Bengal"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-pincode"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Pincode
          </label>
          <input
            id="addr-pincode"
            name="pincode"
            type="text"
            required
            maxLength={6}
            value={formData.pincode}
            onChange={handleChange}
            placeholder="741125"
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-country"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
          >
            Country
          </label>
          <input
            id="addr-country"
            name="country"
            type="text"
            value={formData.country}
            onChange={handleChange}
            className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] focus:border-[#8EAF20] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
            Address Type
          </span>
          <div className="grid grid-cols-3 gap-2">
            {ADDRESS_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, addressType: type }))
                }
                className={`rounded border py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                  formData.addressType === type
                    ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                    : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-xs text-[#F3F3F5] cursor-pointer select-none">
        <input
          type="checkbox"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
          className="h-4 w-4 accent-[#8EAF20] rounded"
        />
        <span>Set as default delivery address</span>
      </label>

      <div className="flex items-center justify-end gap-3 border-t border-[#222226] pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#F3F3F5]/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-[#8EAF20] hover:bg-[#A1C625] disabled:opacity-55 disabled:cursor-not-allowed px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] transition-colors cursor-pointer"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
