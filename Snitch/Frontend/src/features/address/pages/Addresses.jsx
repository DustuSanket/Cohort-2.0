import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useAddress } from "../hooks/useAddress.js";
import AddressForm from "../components/AddressForm.jsx";

function extractExactError(err) {
  if (!err) return null;
  if (typeof err === "string") return err;
  return err.message || err.error || err.errors?.[0]?.msg || null;
}

/**
 * Saved Addresses page (/addresses).
 * Displays saved address cards with Set as Default, Edit, Delete, and + Add New Address modal.
 */
const Addresses = () => {
  const {
    handleGetAddresses,
    handleAddAddress,
    handleUpdateAddress,
    handleSetDefaultAddress,
    handleDeleteAddress,
  } = useAddress();

  const user = useSelector((state) => state.auth.user);
  const currentUser = user?.user || user;

  const { addresses, loading, submitting, error } = useSelector(
    (state) => state.address,
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    if (currentUser) {
      handleGetAddresses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id || currentUser?.id]);

  const openAddModal = () => {
    setEditingAddress(null);
    setModalOpen(true);
  };

  const openEditModal = (address) => {
    setEditingAddress(address);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingAddress(null);
  };

  const handleSave = async (payload) => {
    const saved = editingAddress
      ? await handleUpdateAddress(editingAddress._id, payload)
      : await handleAddAddress(payload);
    if (saved) {
      closeModal();
    }
  };

  const errorMessage = extractExactError(error);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#222226] pb-5">
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F3F5]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Saved Addresses
        </h1>

        {currentUser && (
          <button
            type="button"
            onClick={openAddModal}
            className="self-start sm:self-auto rounded bg-[#8EAF20] hover:bg-[#A1C625] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors cursor-pointer"
          >
            + Add New Address
          </button>
        )}
      </div>

      {errorMessage && !modalOpen && (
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
            Sign in to manage your saved addresses
          </p>
          <Link
            to="/login"
            className="inline-flex rounded bg-[#8EAF20] hover:bg-[#A1C625] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition-colors"
          >
            Sign In
          </Link>
        </div>
      ) : loading && addresses.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-12 text-center text-sm text-[#A0A0A8]">
          Loading addresses...
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded border border-[#222226] bg-[#121215] p-6 sm:p-8 max-w-2xl">
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
            Create Delivery Address
          </h2>
          <AddressForm
            submitting={submitting}
            apiError={error}
            submitLabel="Save Address"
            onSubmit={handleSave}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`flex flex-col justify-between rounded border p-6 space-y-5 bg-[#121215] ${
                addr.isDefault ? "border-[#8EAF20]/50" : "border-[#222226]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-semibold text-[#F3F3F5]">
                      {addr.fullName}
                    </span>
                    <span className="rounded border border-[#222226] bg-[#0B0B0C] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A0A0A8]">
                      {addr.addressType || "home"}
                    </span>
                  </div>

                  {addr.isDefault && (
                    <span className="rounded bg-[#8EAF20] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0B0B0C]">
                      Default
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-sm text-[#A0A0A8]">
                  <p>{addr.addressLine1}</p>
                  {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                  <p>
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  <p>{addr.country || "India"}</p>
                  <p className="pt-1 text-xs text-[#F3F3F5]">
                    Phone: {addr.phone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#222226] pt-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => openEditModal(addr)}
                    className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] hover:text-[#8EAF20] transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-red-500/40 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0A0A8] hover:text-red-300 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>

                {!addr.isDefault && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSetDefaultAddress(addr._id)}
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8EAF20] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    Set as Default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Address Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 overflow-y-auto"
        >
          <div className="w-full max-w-xl rounded border border-[#222226] bg-[#121215] p-6 sm:p-8 space-y-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#222226] pb-4">
              <h2 className="text-base font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="text-lg text-[#A0A0A8] hover:text-[#F3F3F5] cursor-pointer"
              >
                &times;
              </button>
            </div>

            <AddressForm
              key={editingAddress?._id || "new"}
              initialValues={editingAddress}
              submitting={submitting}
              apiError={error}
              submitLabel={editingAddress ? "Update Address" : "Save Address"}
              onSubmit={handleSave}
              onCancel={closeModal}
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default Addresses;
