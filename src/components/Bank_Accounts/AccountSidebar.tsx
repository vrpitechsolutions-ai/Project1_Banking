import type { ElementType } from "react";
import {
  UserRound,
  Landmark,
  Wallet,
  CreditCard,
  MapPin,
  ShieldCheck,
  Headset,
  MessageCircle,
  BadgeCheck,
  Award,
} from "lucide-react";

export type AccountSidebarItem =
  | "Profile Details"
  | "Bank Accounts"
  | "UPI & Mandates"
  | "Saved Cards"
  | "Addresses"
  | "Security & RBI Disclosures";

type AccountSidebarProps = {
  activeItem: AccountSidebarItem;
  onSelectItem: (item: AccountSidebarItem) => void;
};

const navigationItems: { label: AccountSidebarItem; icon: ElementType }[] = [
  { label: "Profile Details", icon: UserRound },
  { label: "Bank Accounts", icon: Landmark },
  { label: "UPI & Mandates", icon: Wallet },
  { label: "Saved Cards", icon: CreditCard },
  { label: "Addresses", icon: MapPin },
  { label: "Security & RBI Disclosures", icon: ShieldCheck },
];

const AccountSidebar = ({ activeItem, onSelectItem }: AccountSidebarProps) => {
  return (
    <aside className="w-full shrink-0 space-y-3 lg:w-[280px]">
      {/* Profile */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#183C86] font-bold text-white">
            RS
          </div>
          <div>
            <p className="flex items-center gap-1 text-sm font-bold text-gray-900">
              Rajesh Sharma
              <BadgeCheck size={15} className="text-[#183C86]" />
            </p>
            <p className="text-xs text-gray-500">+91 98765 43210</p>
          </div>
        </div>

        <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 text-xs font-semibold">
          <span className="flex items-center gap-1 text-amber-700">
            <Award size={14} /> Bharat Gold
          </span>
          <span className="flex items-center gap-1 text-emerald-600">
            <ShieldCheck size={14} /> KYC Verified
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        {navigationItems.map(({ label, icon: Icon }) => {
          const isActive = activeItem === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectItem(label)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200 ${
                isActive
                  ? "bg-[#EAF0FF] font-semibold text-[#183C86]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-[#183C86]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} className="shrink-0" />
                <span className="text-sm">{label}</span>
              </span>

              {isActive && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#183C86]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Support */}
      <div className="rounded-xl border border-[#D6DEF5] bg-[#EEF2FF] p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-[#183C86]">
          <Headset size={18} /> 24×7 Banking Support
        </p>
        <p className="mt-2 text-xs text-gray-600">
          Need assistance with penny drops, auto-refund routing, or IFSC updates?
        </p>
        <a
          href="tel:18002008899"
          className="mt-3 flex justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-[#183C86]"
        >
          1800-200-8899 <span className="text-emerald-600">TOLL-FREE</span>
        </a>
        <button
          type="button"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700"
        >
          <MessageCircle size={14} className="text-emerald-600" /> Chat on WhatsApp
        </button>
      </div>
    </aside>
  );
};

export default AccountSidebar;
