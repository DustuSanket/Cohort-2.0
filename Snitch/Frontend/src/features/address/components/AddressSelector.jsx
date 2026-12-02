import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useAddress } from "../hooks/useAddress.js";
import AddressForm from "./AddressForm.jsx";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * Reusable AddressSelector component for Checkout.
 * - If addresses.length === 0: renders inline Create Delivery Address form.
 * - If addresses exist: renders selectable radio cards + "+ Add New Address" modal.
 */
const AddressSelector = () => {
  const {
    handleGetAddresses,
    handleAddAddress,
    handleSelectAddress,
  } = useAddress();

  const { addresses, selectedAddressId, loading, submitting, error } =
    useSelector((state) => state.address);

  const [addModalOpen, setAddModalOpen] = useState(false);

  useEffect(() => {
    handleGetAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (payload) => {
    const created = await handleAddAddress(payload);
    if (created) {
      handleSelectAddress(created._id);
      setAddModalOpen(false);
    }
  };

  const errorMessage = extractExactError(error);

  if (loading && addresses.length === 0) {
    return (
      <div className="rounded border border-[#222226] bg-[#121215] p-6 text-sm text-[#A0A0A8]">
        Loading delivery addresses...
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="rounded border border-[#222226] bg-[#121215] p-6 space-y-5">
        <div className="border-b border-[#222226] pb-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
            Create Delivery Address
          </h2>
        </div>

        <AddressForm
          submitting={submitting}
          apiError={error}
          submitLabel="Save & Select Address"
          onSubmit={handleCreate}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F3F5]">
          Select Delivery Address
        </h2>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="rounded border border-[#222226] bg-[#121215] hover:border-[#8EAF20] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] transition-colors cursor-pointer"
        >
          + Add New Address
        </button>
      </div>

      {errorMessage && !addModalOpen && (
        <div
          role="alert"
          className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {addresses.map((addr) => {
          const isSelected = selectedAddressId === addr._id;
          return (
            <label
              key={addr._id}
              className={`flex items-start gap-3 rounded border p-4 cursor-pointer transition-colors ${
                isSelected
                  ? "border-[#8EAF20] bg-[#8EAF20]/[0.06]"
                  : "border-[#222226] bg-[#121215] hover:border-[#F3F3F5]/30"
              }`}
            >
              <input
                type="radio"
                name="selectedDeliveryAddress"
                checked={isSelected}
                onChange={() => handleSelectAddress(addr._id)}
                className="mt-1 h-4 w-4 accent-[#8EAF20]"
              />
              <div className="flex-1 space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#F3F3F5]">
                    {addr.fullName}
                  </span>
                  <span className="rounded border border-[#222226] bg-[#0B0B0C] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#A0A0A8]">
                    {addr.addressType || "home"}
                  </span>
                  {addr.isDefault && (
                    <span className="rounded bg-[#8EAF20] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0B0B0C]">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-[#A0A0A8]">
                  {addr.addressLine1}
                  {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}
                </p>
                <p className="text-[#A0A0A8]">
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="text-[#F3F3F5] pt-0.5">Phone: {addr.phone}</p>
              </div>
            </label>
          );
        })}
      </div>

      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 overflow-y-auto"
        >
          <div className="w-full max-w-xl rounded border border-[#222226] bg-[#121215] p-6 sm:p-8 space-y-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#222226] pb-4">
              <h3 className="text-base font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
                Add New Address
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="text-lg text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
              >
                &times;
              </button>
            </div>

            <AddressForm
              submitting={submitting}
              apiError={error}
              submitLabel="Save & Select"
              onSubmit={handleCreate}
              onCancel={() => setAddModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressSelector;
