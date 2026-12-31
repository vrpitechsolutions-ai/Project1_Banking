
import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert, Search } from "lucide-react";
import AddressBookSection from "../components/profile/AddressBook";
import type { CartEntry } from "../components/home/CartDrawer";
import PersonalInformation from "../components/profile/PersonalInformation";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileSidebar from "../components/profile/ProfileSidebar";
import ProfileTrustFooter from "../components/profile/ProfileTrustFooter";
import SupportTicketForm, {
  type TicketSubmission,
} from "../components/profile/SupportTicketForm";
import TicketHistory from "../components/profile/TicketHistory";
import HomeModal from "../components/home/HomeModal";
import {
  createDemoTickets,
  demoAddresses,
  type DeliveryAddress,
  type ProfileDetails,
  type SupportTicket,
} from "../data/profileSupport";

type ProfileScreenProps = {
  userName: string;
  userInitials: string;
  onHome: () => void;
  onOpenReferral: () => void;
  onSignOut: () => void;
  cartEntries: CartEntry[];
  onCartQuantityChange: (productId: string, quantity: number) => void;
  onCartRemove: (productId: string) => void;
};

type StoredCollection<T> = {
  value: T[];
  error: string | null;
};

const profileStorageKeys = {
  addresses: "bharat-commerce-profile-addresses-v1",
  tickets: "bharat-commerce-profile-tickets-v1",
};

const emptyProfile: ProfileDetails = {
  fullName: "",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  emailVerified: false,
  phoneVerified: false,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isDeliveryAddress = (value: unknown): value is DeliveryAddress =>
  isRecord(value) &&
  typeof value.id === "string" &&
  (value.type === "Home" || value.type === "Work" || value.type === "Other") &&
  typeof value.fullName === "string" &&
  typeof value.phone === "string" &&
  typeof value.pinCode === "string" &&
  typeof value.houseFlat === "string" &&
  typeof value.street === "string" &&
  typeof value.city === "string" &&
  typeof value.state === "string" &&
  typeof value.landmark === "string" &&
  typeof value.isDefault === "boolean";

const isSupportTicket = (value: unknown): value is SupportTicket =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.subject === "string" &&
  typeof value.bookingReference === "string" &&
  typeof value.category === "string" &&
  (value.priority === "Low" ||
    value.priority === "Medium" ||
    value.priority === "High (Critical)") &&
  typeof value.description === "string" &&
  Array.isArray(value.attachments) &&
  value.attachments.every(
    (attachment) =>
      isRecord(attachment) &&
      typeof attachment.name === "string" &&
      typeof attachment.size === "number" &&
      typeof attachment.type === "string",
  ) &&
  typeof value.createdAt === "string" &&
  (value.status === "Open" ||
    value.status === "In Progress" ||
    value.status === "Resolved") &&
  typeof value.lastUpdate === "string" &&
  typeof value.sla === "string";

function readStoredCollection<T>(
  key: string,
  fallback: T[],
  isItem: (value: unknown) => value is T,
): StoredCollection<T> {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return { value: fallback, error: null };
    const parsed: unknown = JSON.parse(stored);
    if (
      !Array.isArray(parsed) ||
      !parsed.every((item: unknown) => isItem(item))
    ) {
      return {
        value: fallback,
        error: "Saved browser data was invalid. Example data is shown instead.",
      };
    }
    return { value: parsed, error: null };
  } catch {
    return {
      value: fallback,
      error:
        "Browser storage is unavailable. Changes may not persist after leaving this page.",
    };
  }
}

function useLocalCollection<T>(
  key: string,
  fallback: T[],
  isItem: (value: unknown) => value is T,
) {
  const [stored, setStored] = useState(() =>
    readStoredCollection(key, fallback, isItem),
  );

  const replace = useCallback(
    (nextValue: T[]) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        setStored({ value: nextValue, error: null });
        return true;
      } catch {
        setStored({
          value: nextValue,
          error:
            "Browser storage is unavailable. The change remains on this page but may not persist after leaving it.",
        });
        return false;
      }
    },
    [key],
  );

  return [stored.value, replace, stored.error] as const;
}

function ProfileScreen({
  userName,
  userInitials,
  onHome,
  onOpenReferral,
  onSignOut,
  cartEntries,
  onCartQuantityChange,
  onCartRemove,
}: ProfileScreenProps) {
  const [profile, setProfile] = useState<ProfileDetails>(emptyProfile);
  const [draftProfile, setDraftProfile] =
    useState<ProfileDetails>(emptyProfile);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState<
    Partial<Record<"fullName" | "email" | "phone", string>>
  >({});
  const [profileNotice, setProfileNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [addresses, replaceAddresses, addressStorageError] =
    useLocalCollection(
      profileStorageKeys.addresses,
      demoAddresses,
      isDeliveryAddress,
    );
  const [tickets, replaceTickets, ticketStorageError] = useLocalCollection(
    profileStorageKeys.tickets,
    createDemoTickets(),
    isSupportTicket,
  );
  const [activeSection, setActiveSection] = useState("profile");
  const [searchQuery, setSearchQuery] = useState("");
  const [placeholder, setPlaceholder] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const targets = [
      document.getElementById("personal-information"),
      document.getElementById("support-desk"),
    ].filter((target): target is HTMLElement => target !== null);
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];
        if (visible) {
          setActiveSection(
            visible.target.id === "support-desk" ? "support" : "profile",
          );
        }
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (section: string) => {
    const target = document.getElementById(section);
    if (!target) return;
    setActiveSection(
      section === "support-desk" ||
        section === "raise-ticket" ||
        section === "ticket-history"
        ? "support"
        : section,
    );
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleProfileChange = (
    field: "fullName" | "email" | "phone" | "gender" | "dateOfBirth",
    value: string,
  ) => {
    setDraftProfile((current) => ({ ...current, [field]: value }));
    setProfileErrors((current) => ({ ...current, [field]: undefined }));
    setProfileNotice(null);
  };

  const saveProfile = () => {
    if (!editingProfile) {
      setProfileNotice({
        type: "error",
        message: "Choose Edit Profile before saving changes.",
      });
      return;
    }

    const errors: Partial<Record<"fullName" | "email" | "phone", string>> = {};
    if (draftProfile.fullName.trim().length < 2) {
      errors.fullName = "Enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draftProfile.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!/^[6-9]\d{9}$/.test(draftProfile.phone)) {
      errors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) {
      setProfileNotice({
        type: "error",
        message: "Review the highlighted fields before saving.",
      });
      return;
    }

    const updatedProfile = {
      ...draftProfile,
      fullName: draftProfile.fullName.trim(),
      email: draftProfile.email.trim(),
      emailVerified:
        profile.email === draftProfile.email ? profile.emailVerified : false,
      phoneVerified:
        profile.phone === draftProfile.phone ? profile.phoneVerified : false,
    };
    setProfile(updatedProfile);
    setDraftProfile(updatedProfile);
    setEditingProfile(false);
    setProfileNotice({
      type: "success",
      message: "Profile changes were saved in this page session only.",
    });
  };

  const saveAddress = (address: DeliveryAddress) => {
    const exists = addresses.some((item) => item.id === address.id);
    const shouldDefault = address.isDefault || addresses.length === 0;
    const nextAddresses = exists
      ? addresses.map((item) =>
          item.id === address.id ? { ...address } : { ...item },
        )
      : [...addresses, { ...address }];
    const normalized = shouldDefault
      ? nextAddresses.map((item) => ({
          ...item,
          isDefault: item.id === address.id,
        }))
      : nextAddresses;

    const persisted = replaceAddresses(normalized);
    setToast(
      persisted
        ? "Address saved on this device"
        : "Address updated for this page; browser storage is unavailable",
    );
  };

  const deleteAddress = (addressId: string) => {
    const nextAddresses = addresses.filter((item) => item.id !== addressId);
    if (
      addresses.find((item) => item.id === addressId)?.isDefault &&
      nextAddresses[0]
    ) {
      nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
    }
    const persisted = replaceAddresses(nextAddresses);
    setToast(
      persisted
        ? "Address removed from this device"
        : "Address removed for this page; browser storage is unavailable",
    );
  };

  const setDefaultAddress = (addressId: string) => {
    const nextAddresses = addresses.map((item) => ({
      ...item,
      isDefault: item.id === addressId,
    }));
    const persisted = replaceAddresses(nextAddresses);
    setToast(
      persisted
        ? "Default address updated on this device"
        : "Default updated for this page; browser storage is unavailable",
    );
  };

  const createTicket = (submission: TicketSubmission) => {
    const id = `#TKT-${Date.now().toString(36).toUpperCase()}`;
    const ticket: SupportTicket = {
      ...submission,
      id,
      createdAt: new Date().toISOString(),
      status: "Open",
      lastUpdate: "Saved locally",
      sla: "No provider SLA",
    };
    const persisted = replaceTickets([ticket, ...tickets]);
    setActiveSection("support");
    window.setTimeout(() => scrollTo("ticket-history"), 0);
    return { id, persisted };
  };

  const filteredAddresses = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return addresses;
    return addresses.filter((address) =>
      `${address.type} ${address.fullName} ${address.phone} ${address.pinCode} ${address.houseFlat} ${address.street} ${address.city} ${address.state}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [addresses, searchQuery]);

  const openTicketCount = tickets.filter(
    (ticket) => ticket.status !== "Resolved",
  ).length;
  const persistenceError = addressStorageError || ticketStorageError;

  const showPlaceholder = (title: string, message: string) =>
    setPlaceholder({ title, message });

  const handleSidebarNavigation = (section: string) => {
    if (section === "orders") {
      showPlaceholder(
        "My Orders & Services",
        "Order history and doorstep service bookings are not connected in this demo.",
      );
      return;
    }
    if (section === "payments") {
      showPlaceholder(
        "Payment Methods & UPI",
        "Payment methods and UPI account details require a secure provider integration.",
      );
      return;
    }
    if (section === "privacy") {
      showPlaceholder(
        "Privacy & Security",
        "Account security controls are not connected to an authentication provider.",
      );
      return;
    }
    scrollTo(
      section === "raise-ticket"
        ? "raise-ticket"
        : section === "ticket-history"
          ? "ticket-history"
          : section === "support"
            ? "support-desk"
            : section === "addresses"
              ? "addresses"
              : "personal-information",
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f8fd] text-slate-800">
      <ProfileHeader
        userName={userName}
        userInitials={userInitials}
        activeSection={
          activeSection === "support" ||
          activeSection === "raise-ticket" ||
          activeSection === "ticket-history"
            ? "support"
            : "profile"
        }
        openTicketCount={openTicketCount}
        cartEntries={cartEntries}
        onCartQuantityChange={onCartQuantityChange}
        onCartRemove={onCartRemove}
        onHome={onHome}
        onOpenReferral={onOpenReferral}
        onScroll={scrollTo}
        onSearch={(query) => {
          setSearchQuery(query);
          if (query) scrollTo("ticket-history");
        }}
        onLogout={onSignOut}
        onPlaceholder={showPlaceholder}
      />

      <main className="mx-auto w-full max-w-[1360px] px-3 pb-4 pt-3 sm:px-5 lg:px-7">
        <p className="mb-3 flex items-start gap-1.5 rounded-md border border-blue-100 bg-white px-2.5 py-2 text-[9px] text-slate-600 sm:text-[10px]">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#153579]" />
          Demo profile and example records only. No account verification,
          delivery eligibility, payment, or support backend is connected.
        </p>

        {persistenceError && (
          <p
            role="status"
            className="mb-3 flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-2 text-[10px] text-amber-900"
          >
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {persistenceError}
          </p>
        )}

        {searchQuery && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-[10px] text-blue-900">
            <span className="inline-flex items-center gap-1">
              <Search className="h-3 w-3" />
              Searching saved addresses and local tickets for
              <strong>&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="font-semibold hover:underline"
            >
              Clear search
            </button>
          </div>
        )}

        <div className="grid items-start gap-3 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
          <ProfileSidebar
            activeSection={activeSection}
            openTicketCount={openTicketCount}
            addressCount={addresses.length}
            onNavigate={handleSidebarNavigation}
            onLogout={onSignOut}
            onPlaceholder={showPlaceholder}
          />

          <div className="min-w-0 space-y-3">
            <section className="rounded-xl border border-[#c9cad8] bg-white p-4 sm:p-6">
              <PersonalInformation
                profile={profile}
                draft={draftProfile}
                editing={editingProfile}
                errors={profileErrors}
                notice={profileNotice}
                onEdit={() => {
                  if (!editingProfile) setDraftProfile(profile);
                  setEditingProfile(true);
                  setProfileNotice(null);
                }}
                onCancel={() => {
                  setDraftProfile(profile);
                  setEditingProfile(false);
                  setProfileErrors({});
                  setProfileNotice(null);
                }}
                onChange={handleProfileChange}
                onSave={saveProfile}
              />

              <AddressBookSection
                addresses={filteredAddresses}
                onSave={saveAddress}
                onDelete={deleteAddress}
                onSetDefault={setDefaultAddress}
              />
            </section>

            <section id="support-desk" className="scroll-mt-40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Support &amp; Help Desk
                  </h2>
                  <p className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">
                    Local demonstration forms for delivery, payment, product,
                    and account enquiries.
                  </p>
                </div>
                <div className="flex gap-1 rounded-md border border-slate-300 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => scrollTo("raise-ticket")}
                    className="min-h-7 rounded px-2 text-[9px] font-semibold text-[#153579] hover:bg-[#f1f3fb]"
                  >
                    Raise Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTo("ticket-history")}
                    className="min-h-7 rounded px-2 text-[9px] font-semibold text-slate-700 hover:bg-[#f1f3fb]"
                  >
                    Follow-up Log
                  </button>
                </div>
              </div>

              <SupportTicketForm
                onCreate={createTicket}
                onCancel={() => setActiveSection("support")}
              />
              <TicketHistory tickets={tickets} searchQuery={searchQuery} />
            </section>
          </div>
        </div>
      </main>

      <ProfileTrustFooter />

      {placeholder && (
        <HomeModal
          title={placeholder.title}
          onClose={() => setPlaceholder(null)}
        >
          <div className="p-5">
            <p className="rounded-md bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
              {placeholder.message}
            </p>
            <button
              type="button"
              onClick={() => setPlaceholder(null)}
              className="mt-4 w-full rounded-md bg-[#102f78] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#173d91]"
            >
              Close
            </button>
          </div>
        </HomeModal>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[120] -translate-x-1/2 rounded-md bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default ProfileScreen;
