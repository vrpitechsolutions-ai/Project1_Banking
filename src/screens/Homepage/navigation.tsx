import { useEffect, useRef, useState } from "react";
import type { ComponentType, FormEvent } from "react";
import {
  Gift,
  Home,
  Landmark,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";

export type NavTabId =
  | "home"
  | "ecommerce"
  | "buy-products"
  | "financial-services"
  | "gift-cards"
  | "ekart";

export interface NavItem {
  id: NavTabId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string;
  breadcrumb: string;
}

interface NavigationProps {
  activeTab?: NavTabId;
  onTabChange?: (tabId: NavTabId) => void;
  defaultLocation?: string;
  onLocationChange?: (location: string) => void;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    icon: Home,
    breadcrumb: "E-Commerce & Financial Services",
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    icon: Store,
    breadcrumb: "E-Commerce Marketplace",
  },
  {
    id: "buy-products",
    label: "Buy Products",
    icon: ShoppingBag,
    breadcrumb: "Buy Products",
  },
  {
    id: "financial-services",
    label: "Financial Services",
    icon: Landmark,
    badge: "FINTECH",
    breadcrumb: "Financial Services",
  },
  {
    id: "gift-cards",
    label: "Gift Cards",
    icon: Gift,
    breadcrumb: "Gift Cards & Vouchers",
  },
  {
    id: "ekart",
    label: "E-Kart",
    icon: Truck,
    breadcrumb: "E-Kart Delivery Hub",
  },
];

const QUICK_LOCATIONS = [
  "New Delhi 110001",
  "Mumbai 400001",
  "Bengaluru 560001",
  "Hyderabad 500001",
];

export default function Navigation({
  activeTab,
  onTabChange,
  defaultLocation = "New Delhi 110001",
  onLocationChange,
}: NavigationProps) {
  const [internalTab, setInternalTab] = useState<NavTabId>("home");
  const [location, setLocation] = useState(defaultLocation);
  const [editingLocation, setEditingLocation] = useState(false);
  const [draftLocation, setDraftLocation] = useState(defaultLocation);
  const [locationError, setLocationError] = useState("");
  const locationRef = useRef<HTMLDivElement>(null);

  const currentTabId = activeTab ?? internalTab;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        locationRef.current &&
        event.target instanceof Node &&
        !locationRef.current.contains(event.target)
      ) {
        setEditingLocation(false);
        setLocationError("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEditingLocation(false);
        setLocationError("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleTabSelect(tabId: NavTabId) {
    if (activeTab === undefined) {
      setInternalTab(tabId);
    }
    onTabChange?.(tabId);
  }

  function applyLocation(nextLocation: string) {
    setLocation(nextLocation);
    setDraftLocation(nextLocation);
    setLocationError("");
    setEditingLocation(false);
    onLocationChange?.(nextLocation);
  }

  function handleSaveLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = draftLocation.trim();
    if (!cleaned) {
      setLocationError("Enter a city name or 6-digit PIN code.");
      return;
    }
    if (/^\d+$/.test(cleaned) && !/^[1-9]\d{5}$/.test(cleaned)) {
      setLocationError("Enter a valid 6-digit Indian PIN code.");
      return;
    }
    applyLocation(cleaned);
  }

  return (
    <nav
      aria-label="Primary categories"
      className="w-full border-b border-[#E2E8F0] bg-white"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col md:flex-row md:items-center md:justify-between md:px-4 lg:px-6">
        {/* Swipeable horizontal tab list */}
        <div className="flex w-full min-w-0 items-center gap-4 overflow-x-auto px-3 [scrollbar-width:none] sm:gap-6 sm:px-4 md:w-auto md:px-0 lg:gap-7 [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === currentTabId;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-[2.5px] py-2.5 text-[12.5px] transition-colors sm:text-[13px] ${
                  isActive
                    ? "border-[#0B2562] font-semibold text-[#0B2562]"
                    : "border-transparent font-medium text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <Icon
                  className={`h-[15px] w-[15px] shrink-0 ${
                    isActive ? "text-[#0B2562]" : "text-[#64748B]"
                  }`}
                />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-0.5 rounded-full bg-[#E0E7FF] px-2 py-[2px] text-[9px] font-bold uppercase tracking-[0.04em] text-[#0B2562]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Delivery Location (full-width strip on mobile, right-aligned from md) */}
        <div
          ref={locationRef}
          className="relative flex w-full shrink-0 items-center justify-between gap-2 border-t border-[#F1F5F9] px-3 py-2 text-[12px] sm:px-4 md:w-auto md:justify-start md:border-t-0 md:px-0 md:pl-4"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
            <span className="shrink-0 text-[#64748B]">Delivering to</span>
            <span className="truncate font-semibold text-[#0F172A]">
              {location}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={editingLocation}
            onClick={() => {
              setDraftLocation(location);
              setLocationError("");
              setEditingLocation((prev) => !prev);
            }}
            className="shrink-0 cursor-pointer font-semibold text-[#0B2562] hover:underline md:ml-1"
          >
            Change
          </button>

          {editingLocation && (
            <>
              {/* Mobile scrim behind bottom sheet */}
              <div
                aria-hidden="true"
                onClick={() => {
                  setEditingLocation(false);
                  setLocationError("");
                }}
                className="fixed inset-0 z-50 bg-slate-900/35 sm:hidden"
              />

              {/* Bottom sheet on mobile, anchored popover on tablet/desktop */}
              <div className="fixed inset-x-3 bottom-3 z-[60] rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-72 sm:rounded-xl sm:p-3 sm:shadow-lg">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#0F172A] sm:text-[12px]">
                    Change delivery location
                  </span>
                  <button
                    type="button"
                    aria-label="Close location popover"
                    onClick={() => {
                      setEditingLocation(false);
                      setLocationError("");
                    }}
                    className="cursor-pointer rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  </button>
                </div>

                <form onSubmit={handleSaveLocation} className="flex gap-1.5">
                  <input
                    type="text"
                    autoFocus
                    value={draftLocation}
                    onChange={(event) => {
                      setDraftLocation(event.target.value);
                      setLocationError("");
                    }}
                    placeholder="City & 6-digit PIN code"
                    aria-label="Enter city and PIN code"
                    className="min-w-0 flex-1 rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:py-1.5 sm:text-xs"
                  />
                  <button
                    type="submit"
                    className="shrink-0 cursor-pointer rounded-lg bg-[#163A7D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0E2E68] sm:px-3 sm:py-1.5"
                  >
                    Apply
                  </button>
                </form>

                {locationError && (
                  <p className="mt-1.5 text-[11px] text-red-600">
                    {locationError}
                  </p>
                )}

                <div className="mt-3 border-t border-[#F1F5F9] pt-2.5 sm:mt-2.5 sm:pt-2">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-[#64748B]">
                    Quick Select
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_LOCATIONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => applyLocation(preset)}
                        className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-[11px] transition-colors sm:px-2 sm:py-1 ${
                          preset === location
                            ? "border-[#0B2562] bg-[#EFF6FF] font-semibold text-[#0B2562]"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
