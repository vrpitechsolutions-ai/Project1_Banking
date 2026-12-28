import { useState } from "react";
import { Store, Search, Bell, ChevronDown, MapPin, ShoppingBag } from "lucide-react";

import AccountNavigation from "./AccountNavigation";

const locations = [
  "New Delhi 110001",
  "Mumbai 400001",
  "Bengaluru 560001",
  "Hyderabad 500001",
];

const notifications = [
  "Your SBI account was verified successfully.",
  "Refund is credited to your primary account.",
  "New referral payout is available.",
];

const Header = ({ activeNav, onSelectNav }: { activeNav?: string; onSelectNav?: (item: string) => void }) => {
  const [openMenu, setOpenMenu] = useState<"location" | "notifications" | null>(null);
  const [location, setLocation] = useState(locations[0]);
  const [unread, setUnread] = useState(true);

  const toggleNotifications = () => {
    setOpenMenu(openMenu === "notifications" ? null : "notifications");
    setUnread(false);
  };

  return (
    <>
      {openMenu && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
      )}

      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1200px] mx-auto px-4 h-[56px] flex items-center gap-5">
          {/* BRAND */}
          <div className="flex items-center gap-2 shrink-0">
            <Store size={20} className="text-[#183C86]" />
            <span className="text-[16px] font-bold text-[#183C86]">Bharat Commerce</span>
          </div>

          {/* LOCATION */}
          <div className="relative z-20 hidden sm:block shrink-0">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "location" ? null : "location")}
              aria-expanded={openMenu === "location"}
              className="flex items-center gap-1.5 rounded-md border border-[#D8DDE7] bg-[#F8FAFC] px-2 py-1 text-left"
            >
              <MapPin size={14} className="text-[#183C86]" />
              <span>
                <span className="block text-[9px] text-[#64748B] leading-none">Deliver to</span>
                <span className="block text-[11px] font-semibold text-[#334155] mt-0.5">
                  {location}
                </span>
              </span>
              <ChevronDown size={12} className="text-[#64748B]" />
            </button>

            {openMenu === "location" && (
              <div className="absolute left-0 top-full mt-1 w-44 rounded-md border border-[#D8DDE7] bg-white py-1 shadow-lg">
                {locations.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setLocation(item);
                      setOpenMenu(null);
                    }}
                    className={
                      "block w-full px-3 py-2 text-left text-[11px] hover:bg-[#EEF2FF] " +
                      (item === location ? "font-semibold text-[#183C86]" : "text-[#334155]")
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SEARCH */}
          <div className="flex-1 min-w-0 max-w-[480px] h-[34px] flex border border-[#D8DDE7] rounded-md overflow-hidden bg-[#F8FAFC]">
            <div className="flex items-center flex-1 min-w-0 px-2 gap-1.5">
              <Search size={14} className="text-[#94A3B8] shrink-0" />
              <input
                type="text"
                placeholder="Search verified services, electronic products, or pay"
                className="w-full bg-transparent outline-none text-[11px] text-[#334155] placeholder:text-[#94A3B8]"
              />
            </div>
            <button type="button" className="px-4 bg-[#183C86] text-white text-[11px] font-semibold">
              Search
            </button>
          </div>

          {/* RIGHT */}
          <div className="ml-auto flex items-center gap-4 shrink-0">
            <span className="hidden md:flex items-center gap-1.5 rounded-md border border-[#D8DDE7] px-2 py-1.5 text-[11px] font-semibold text-[#334155]">
              <ShoppingBag size={14} className="text-[#183C86]" />
              2 | ₹2,499
            </span>

            <div className="relative z-20">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={openMenu === "notifications"}
                onClick={toggleNotifications}
                className="relative block"
              >
                <Bell size={17} className="text-[#475569]" />
                {unread && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
                )}
              </button>

              {openMenu === "notifications" && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-md border border-[#D8DDE7] bg-white shadow-lg">
                  <p className="border-b border-[#E5E7EB] px-3 py-2 text-[12px] font-bold text-[#183C86]">
                    Notifications
                  </p>
                  {notifications.map((item) => (
                    <p key={item} className="border-b border-[#F1F5F9] px-3 py-2 text-[11px] text-[#334155]">
                      {item}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <div className="w-[30px] h-[30px] rounded-full bg-[#183C86] text-white flex items-center justify-center text-[11px] font-bold">
                RS
              </div>
              <div>
                <p className="text-[9px] text-[#64748B]">Namaste,</p>
                <p className="text-[11px] font-semibold text-[#334155]">Rajesh Sharma</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <AccountNavigation activeItem={activeNav} onSelectItem={onSelectNav} />
    </>
  );
};

export default Header;