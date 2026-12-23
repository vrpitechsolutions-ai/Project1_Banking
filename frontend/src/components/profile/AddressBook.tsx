import { useState, type FormEvent } from "react";
import {
  Check,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  Truck,
} from "lucide-react";
import type { AddressKind, DeliveryAddress } from "../../data/profileSupport";
import HomeModal from "../home/HomeModal";

type AddressBookProps = {
  addresses: DeliveryAddress[];
  onSave: (address: DeliveryAddress) => void;
  onDelete: (addressId: string) => void;
  onSetDefault: (addressId: string) => void;
};

type AddressErrors = Partial<Record<keyof DeliveryAddress, string>>;

const emptyAddress = (): DeliveryAddress => ({
  id: "",
  type: "Home",
  fullName: "",
  phone: "",
  pinCode: "",
  houseFlat: "",
  street: "",
  city: "",
  state: "",
  landmark: "",
  isDefault: false,
});

function AddressBook({
  addresses,
  onSave,
  onDelete,
  onSetDefault,
}: AddressBookProps) {
  const [addressDraft, setAddressDraft] = useState<DeliveryAddress | null>(
    null,
  );
  const [deleteCandidate, setDeleteCandidate] =
    useState<DeliveryAddress | null>(null);
  const [errors, setErrors] = useState<AddressErrors>({});

  const openNewAddress = () => {
    setErrors({});
    setAddressDraft(emptyAddress());
  };

  const openEditAddress = (address: DeliveryAddress) => {
    setErrors({});
    setAddressDraft({ ...address });
  };

  const validate = (draft: DeliveryAddress) => {
    const nextErrors: AddressErrors = {};
    if (!draft.fullName.trim()) nextErrors.fullName = "Enter the recipient name.";
    if (!/^[6-9]\d{9}$/.test(draft.phone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!/^\d{6}$/.test(draft.pinCode)) {
      nextErrors.pinCode = "Enter a valid 6-digit PIN code.";
    }
    if (!draft.houseFlat.trim()) nextErrors.houseFlat = "Enter house or flat details.";
    if (!draft.street.trim()) nextErrors.street = "Enter the street or area.";
    if (!draft.city.trim()) nextErrors.city = "Enter the city.";
    if (!draft.state.trim()) nextErrors.state = "Enter the state.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!addressDraft || !validate(addressDraft)) return;
    onSave({
      ...addressDraft,
      id:
        addressDraft.id ||
        `address-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: addressDraft.fullName.trim(),
      phone: addressDraft.phone.trim(),
      pinCode: addressDraft.pinCode.trim(),
      houseFlat: addressDraft.houseFlat.trim(),
      street: addressDraft.street.trim(),
      city: addressDraft.city.trim(),
      state: addressDraft.state.trim(),
      landmark: addressDraft.landmark.trim(),
    });
    setAddressDraft(null);
  };

  const updateDraft = <K extends keyof DeliveryAddress>(
    field: K,
    value: DeliveryAddress[K],
  ) => {
    setAddressDraft((current) =>
      current ? { ...current, [field]: value } : current,
    );
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  return (
    <section
      id="addresses"
      className="scroll-mt-40 pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Saved Delivery Addresses
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Choose or update primary addresses for delivery and service technician dispatches.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewAddress}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#c9cad8] bg-[#fbfbff] px-3 text-xs font-semibold text-[#153579] hover:bg-[#f4f6fc]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add New Address
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {addresses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-xs text-slate-500 md:col-span-2">
            No saved addresses. Add an address to keep it in this browser.
          </div>
        ) : (
          addresses.map((address) => (
            <article
              key={address.id}
              className={`flex min-h-[205px] min-w-0 flex-col rounded-xl border p-4 ${
                address.isDefault
                  ? "border-2 border-[#91a5d6] bg-[#fbfcff]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {address.isDefault && (
                    <span className="inline-flex rounded-full bg-[#153579] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
                      Default Delivery
                    </span>
                  )}
                  {!address.isDefault && (
                    <span className="inline-flex rounded-full bg-[#edf0fb] px-2 py-1 text-[9px] font-semibold text-slate-700">
                      {address.type} / Office
                    </span>
                  )}
                  <h3 className="mt-2 truncate text-sm font-bold text-slate-900">
                    {address.type === "Home"
                      ? `Home (${address.city})`
                      : address.houseFlat || address.type}
                  </h3>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${address.type} address`}
                    onClick={() => openEditAddress(address)}
                    className="flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#153579]"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${address.type} address`}
                    onClick={() => setDeleteCandidate(address)}
                    className="flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <p className="mt-2 text-xs font-medium text-slate-700">
                {address.fullName || "Recipient not added"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {address.houseFlat}, {address.street}, {address.city},{" "}
                {address.state} - {address.pinCode}
                {address.landmark ? ` · Near ${address.landmark}` : ""}
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                Contact: {address.phone ? `+91 ${address.phone}` : "Not provided"}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                {address.type === "Home" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800">
                    <Truck className="h-3.5 w-3.5" />
                    Express eligibility requires provider confirmation
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock3 className="h-3.5 w-3.5" />
                    Delivery schedule subject to provider availability
                  </span>
                )}
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => onSetDefault(address.id)}
                    className="inline-flex min-h-8 items-center gap-1 text-[10px] font-semibold text-[#153579] hover:underline"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Set as Default
                  </button>
                )}
                {address.isDefault && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800">
                    <Check className="h-3.5 w-3.5" />
                    Default
                  </span>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {addressDraft && (
        <HomeModal
          title={addressDraft.id ? "Edit delivery address" : "Add new address"}
          onClose={() => setAddressDraft(null)}
        >
          <form onSubmit={submitAddress} className="space-y-3 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[10px] font-semibold text-slate-700">
                Address Type *
                <select
                  value={addressDraft.type}
                  onChange={(event) =>
                    updateDraft("type", event.target.value as AddressKind)
                  }
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                >
                  <option>Home</option>
                  <option>Work</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="text-[10px] font-semibold text-slate-700">
                Full Name *
                <input
                  value={addressDraft.fullName}
                  onChange={(event) => updateDraft("fullName", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                  autoComplete="name"
                />
                {errors.fullName && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.fullName}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700">
                Phone Number *
                <span className="mt-1 flex min-h-9 overflow-hidden rounded-md border border-slate-300">
                  <span className="flex items-center border-r border-slate-300 bg-slate-50 px-2 text-xs font-normal">
                    +91
                  </span>
                  <input
                    inputMode="numeric"
                    value={addressDraft.phone}
                    onChange={(event) =>
                      updateDraft(
                        "phone",
                        event.target.value.replace(/\D/g, "").slice(0, 10),
                      )
                    }
                    className="min-w-0 flex-1 px-2.5 text-xs font-normal outline-none"
                    autoComplete="tel-national"
                  />
                </span>
                {errors.phone && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.phone}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700">
                PIN Code *
                <input
                  inputMode="numeric"
                  value={addressDraft.pinCode}
                  onChange={(event) =>
                    updateDraft(
                      "pinCode",
                      event.target.value.replace(/\D/g, "").slice(0, 6),
                    )
                  }
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
                {errors.pinCode && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.pinCode}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700 sm:col-span-2">
                House / Flat / Building *
                <input
                  value={addressDraft.houseFlat}
                  onChange={(event) => updateDraft("houseFlat", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
                {errors.houseFlat && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.houseFlat}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700 sm:col-span-2">
                Street / Area *
                <input
                  value={addressDraft.street}
                  onChange={(event) => updateDraft("street", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
                {errors.street && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.street}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700">
                City *
                <input
                  value={addressDraft.city}
                  onChange={(event) => updateDraft("city", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
                {errors.city && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.city}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700">
                State *
                <input
                  value={addressDraft.state}
                  onChange={(event) => updateDraft("state", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
                {errors.state && (
                  <span className="mt-1 block text-[9px] text-red-700">
                    {errors.state}
                  </span>
                )}
              </label>
              <label className="text-[10px] font-semibold text-slate-700 sm:col-span-2">
                Landmark (Optional)
                <input
                  value={addressDraft.landmark}
                  onChange={(event) => updateDraft("landmark", event.target.value)}
                  className="mt-1 min-h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs font-normal"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setAddressDraft(null)}
                className="min-h-9 rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-9 rounded-md bg-[#102f78] px-4 text-xs font-semibold text-white hover:bg-[#173d91]"
              >
                Save Address
              </button>
            </div>
          </form>
        </HomeModal>
      )}

      {deleteCandidate && (
        <HomeModal
          title="Delete saved address?"
          onClose={() => setDeleteCandidate(null)}
        >
          <div className="p-5">
            <p className="text-xs leading-relaxed text-slate-600">
              Remove the {deleteCandidate.type.toLowerCase()} address from this
              browser?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                className="min-h-9 rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteCandidate.id);
                  setDeleteCandidate(null);
                }}
                className="min-h-9 rounded-md bg-red-700 px-3 text-xs font-semibold text-white hover:bg-red-800"
              >
                Delete address
              </button>
            </div>
          </div>
        </HomeModal>
      )}
    </section>
  );
}

export default AddressBook;
