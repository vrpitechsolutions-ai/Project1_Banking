import {
  BadgeHelp,
  ChevronRight,
  Headset,
  LogOut,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  PlusCircle,
  UserRound,
  Wallet,
} from "lucide-react";
import { FaShieldHalved } from "react-icons/fa6";

type ProfileSidebarProps = {
  activeSection: string;
  openTicketCount: number;
  addressCount: number;
  onNavigate: (section: string) => void;
  onLogout: () => void;
  onPlaceholder: (title: string, message: string) => void;
};

const sidebarItems = [
  { label: "Profile Management", icon: UserRound, section: "profile" },
  { label: "Support & Help Desk", icon: BadgeHelp, section: "support" },
  { label: "Raise New Ticket", icon: PlusCircle, section: "raise-ticket", inset: true },
  { label: "My Tickets (Follow-up)", icon: null, section: "ticket-history", inset: true },
  {
    label: "My Orders & Services",
    icon: Package,
    section: "orders",
    placeholder: true,
  },
  { label: "Saved Addresses", icon: MapPin, section: "addresses", count: "addresses" },
  {
    label: "Payment Methods & UPI",
    icon: Wallet,
    section: "payments",
    placeholder: true,
  },
  {
    label: "Privacy & Security",
    icon: FaShieldHalved,
    section: "privacy",
    placeholder: true,
  },
] as const;

function ProfileSidebar({
  activeSection,
  openTicketCount,
  addressCount,
  onNavigate,
  onLogout,
  onPlaceholder,
}: ProfileSidebarProps) {
  const handleItem = (item: (typeof sidebarItems)[number]) => {
    if ("placeholder" in item && item.placeholder) {
      const title =
        item.section === "orders"
          ? "My Orders & Services"
          : item.section === "payments"
            ? "Payment Methods & UPI"
            : "Privacy & Security";
      onPlaceholder(
        title,
        "This area is not connected to an account provider yet. No account data or payment method was changed.",
      );
      return;
    }
    onNavigate(item.section);
  };

  return (
    <aside className="min-w-0 space-y-3 lg:sticky lg:top-3 lg:self-start">
      <nav
        aria-label="Profile sections"
        className="overflow-hidden rounded-[18px] border border-[#c9cad8] bg-white p-3 sm:p-3.5"
      >
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.section;
          const inset = "inset" in item && item.inset;
          const isProfile = item.section === "profile";
          const isSupport = item.section === "support";
          const isFollowUp = item.section === "ticket-history";
          const count =
            "count" in item && item.count === "addresses"
              ? addressCount
              : isSupport
                ? openTicketCount
                : null;

          return (
            <button
              type="button"
              key={item.section}
              onClick={() => handleItem(item)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg text-left transition ${
                inset
                  ? `ml-16 min-h-[46px] w-[calc(100%-4rem)] px-3 text-xl lg:text-sm xl:text-base ${
                      isFollowUp
                        ? "bg-[#f0f2ff] font-semibold text-[#082f83]"
                        : "text-slate-600 hover:bg-[#f0f2ff] hover:text-[#082f83]"
                    }`
                  : isProfile
                    ? `w-full min-h-[72px] px-4 text-2xl font-semibold lg:min-h-[52px] lg:text-base xl:min-h-[60px] xl:text-lg ${
                        active
                          ? "bg-[#203f95] text-white"
                          : "text-slate-700 hover:bg-[#f0f2ff] hover:text-[#153579]"
                      }`
                    : isSupport
                      ? `w-full min-h-[112px] px-4 text-xl font-semibold lg:min-h-[68px] lg:text-sm xl:min-h-[78px] xl:text-base ${
                          active
                            ? "bg-[#203f95] text-white"
                            : "text-slate-800 hover:bg-[#f0f2ff]"
                        }`
                      : `w-full min-h-[78px] px-4 text-2xl lg:min-h-[52px] lg:text-sm xl:min-h-[60px] xl:text-base ${
                          active
                            ? "bg-[#f0f2ff] font-semibold text-[#082f83]"
                            : "text-[#4b4d59] hover:bg-[#f0f2ff] hover:text-[#153579]"
                        }`
              } ${
                inset && active ? "bg-[#f0f2ff] font-semibold text-[#082f83]" : ""
              }`}
            >
              {Icon && !inset && (
                <Icon
                  className={`h-6 w-6 shrink-0 lg:h-5 lg:w-5 ${
                    active && isProfile
                      ? "fill-white text-white"
                      : isSupport
                        ? "text-[#082f83]"
                        : "text-[#4b4d59]"
                  }`}
                />
              )}
              {inset && <span className="min-w-0 flex-1">{item.label}</span>}
              {!inset && (
                <span
                  className={`min-w-0 flex-1 leading-6 ${
                    isSupport ? "max-w-[190px]" : ""
                  }`}
                >
                  {item.label}
                </span>
              )}
              {count !== null && count > 0 && (
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-center font-bold leading-tight ${
                    isSupport
                      ? "min-w-[94px] rounded-full bg-[#ff9f0a] px-3 py-2 text-lg text-[#3d2c00] lg:min-w-[66px] lg:px-2 lg:py-1 lg:text-xs xl:text-sm"
                      : "min-w-10 rounded-md bg-[#e8ebf8] px-2 py-1.5 text-lg text-slate-600 lg:min-w-7 lg:py-1 lg:text-xs xl:text-sm"
                  }`}
                >
                  {isSupport ? (
                    <>
                      <span className="block">{count}</span>
                      <span className="block">active</span>
                    </>
                  ) : (
                    count
                  )}
                </span>
              )}
              {inset && !item.icon && openTicketCount > 0 && (
                <span
                  aria-label="Tickets need follow-up"
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff9f0a]"
                />
              )}
              {inset && Icon && (
                <Icon className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              )}
              {!inset && !isSupport && !("count" in item) && (
                <ChevronRight
                  className={`h-4 w-4 shrink-0 ${
                    active && isProfile ? "text-white" : "text-slate-500"
                  }`}
                />
              )}
            </button>
          );
        })}
        <div className="-mx-3 -mb-3 mt-3 border-t border-[#e4e5ee] bg-[#fafaff] px-3 pb-3 pt-3 sm:-mx-3.5 sm:-mb-3.5 sm:px-3.5">
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[68px] w-full items-center gap-3 rounded-lg px-3 text-left text-2xl font-semibold text-red-700 hover:bg-red-50 lg:min-h-[52px] lg:text-base xl:min-h-[60px] xl:text-lg"
          >
            <LogOut className="h-6 w-6 lg:h-5 lg:w-5" />
            Logout
          </button>
        </div>
      </nav>

      <section className="rounded-xl border border-[#c9cad8] bg-[#f0f2fc] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082f83] text-white">
            <Headset className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-5 text-slate-900">
              Need Quick Assistance?
            </h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              24/7 Pan-India resolution desk for orders &amp; doorstep bookings.
            </p>
          </div>
        </div>
        <a
          href="tel:18002008899"
          className="mt-4 flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#c9cad8] bg-white px-2 text-sm font-semibold text-[#082f83] hover:bg-slate-50"
        >
          <Phone className="h-4 w-4" />
          Toll Free: 1800-200-8899
        </a>
        <a
          href="https://wa.me/918002008899?text=Hello%2C%20I%20need%20support."
          target="_blank"
          rel="noreferrer"
          className="mt-2 flex min-h-10 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-[#dff5f1] px-2 text-sm font-semibold text-[#008f85] hover:bg-emerald-100"
        >
          <MessageSquareText className="h-4 w-4" />
          Chat on WhatsApp
        </a>
      </section>
    </aside>
  );
}

export default ProfileSidebar;
