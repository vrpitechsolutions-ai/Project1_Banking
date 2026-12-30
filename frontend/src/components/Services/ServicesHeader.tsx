import {
  Bell,
  ChevronDown,
  MapPin,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { BrandSymbol } from "../BrandLogo";

type ServicesHeaderProps = {
  onBack: () => void;
  onNavigationSelect: (item: string) => void;
  onUtilityAction: (action: string) => void;
};

const navigationItems = [
  "Home",
  "E-Commerce",
  "Services HUB",
  "Financial Services",
  "Gift Cards",
  "E-Kart",
];

export default function ServicesHeader({
  onBack,
  onNavigationSelect,
  onUtilityAction,
}: ServicesHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-[50px] w-[90%] max-w-[1200px] items-center gap-2 px-3 lg:gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to login"
          className="flex shrink-0 items-center gap-1.5"
        >
          <BrandSymbol />
          <span className="hidden flex-col items-start leading-tight md:flex">
            <strong className="whitespace-nowrap text-[10px] text-blue-950">
              Bharat Commerce &amp; Pay
            </strong>
            <small className="whitespace-nowrap text-[6px] font-bold tracking-[0.08em] text-slate-500">
              GOVT. APPROVED DIGITAL SYSTEM
            </small>
          </span>
        </button>

        <a
          href="https://www.google.com/maps/search/?api=1&query=New+Delhi+110001"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View New Delhi 110001 on map"
          className="hidden h-8 shrink-0 items-center gap-2 rounded-md border border-slate-200 px-2.5 text-[10px] leading-tight text-slate-500 hover:border-blue-300 hover:bg-blue-50 sm:flex"
        >
          <MapPin size={14} className="text-blue-800" />
          <span className="whitespace-nowrap">
            Deliver to
            <br />
            <strong className="text-slate-700">New Delhi 110001</strong>
          </span>
        </a>

        <label className="mx-auto flex h-8 min-w-[150px] max-w-[310px] flex-1 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-slate-400">
          <Search size={14} />
          <input
            aria-label="Search recharge"
            placeholder="Search recharge"
            className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none"
          />
          <kbd className="rounded border border-slate-200 bg-white px-1 text-[9px]">
            ⌘ K
          </kbd>
        </label>

        <div className="hidden shrink-0 items-center gap-1.5 rounded-md border border-slate-200 px-2 py-1 sm:flex">
          <Wallet size={15} className="text-blue-800" />
          <span className="text-[9px] leading-tight text-slate-500">
            Wallet
            <br />
            <b className="text-slate-800">₹12,450</b>
          </span>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => onUtilityAction("Notifications")}
          className="hidden p-1 text-slate-500 sm:block"
        >
          <Bell size={16} />
        </button>
        <button
          type="button"
          aria-label="Refresh services"
          onClick={() => onUtilityAction("Refresh services")}
          className="hidden p-1 text-slate-500 sm:block"
        >
          <RefreshCw size={14} />
        </button>
        <button
          type="button"
          aria-label="Shopping cart"
          onClick={() => onUtilityAction("Shopping cart")}
          className="relative hidden p-1 text-slate-500 sm:block"
        >
          <ShoppingBag size={15} />
          <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-amber-500" />
        </button>
        <div className="hidden shrink-0 items-center gap-2 min-[900px]:flex">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-blue-900">
            RS
          </span>
          <span className="whitespace-nowrap text-[9px] leading-tight text-slate-500">
            Verified Citizen
            <br />
            <b className="text-slate-800">Namaste, Rajesh S.</b>
          </span>
          <ChevronDown size={13} />
        </div>
      </div>

      <nav aria-label="Main navigation" className="border-t border-slate-100">
        <div className="mx-auto flex w-[90%] max-w-[1200px] items-center gap-6 overflow-x-auto px-3 text-[10px] sm:gap-8">
          {navigationItems.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => onNavigationSelect(item)}
              aria-current={item === "Services HUB" ? "page" : undefined}
              className={`shrink-0 border-b-2 py-2.5 ${
                item === "Services HUB"
                  ? "border-blue-800 font-bold text-blue-900"
                  : "border-transparent text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
