import { useState } from "react";
import { Headset, ShieldCheck } from "lucide-react";

const navigationItems = [
  "Home",
  "Orders",
  "Services",
  "UPI & Wallet",
  "Bank Accounts",
  "Help",
];

interface AccountNavigationProps {
  activeItem?: string;
  onSelectItem?: (item: string) => void;
}

const AccountNavigation = ({ activeItem: controlledActive, onSelectItem }: AccountNavigationProps) => {
  const [internalActive, setActiveItem] = useState("Bank Accounts"); const activeItem = controlledActive ?? internalActive;

  const handleClick = (item: string) => {
    if (item === "Home") {
      window.location.assign("/");
      return;
    }
    setActiveItem(item);
    onSelectItem?.(item);
  };

  return (
    <div className="h-[38px] bg-white border-b border-[#E5E7EB]">
      <div className="max-w-[1200px] mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex items-center gap-7 h-full">
          {navigationItems.map((item) => {
            const active = activeItem === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => handleClick(item)}
                className={`h-full text-[11px] font-medium whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? "text-[#183C86] border-[#183C86] font-semibold"
                    : "text-[#4B5563] border-transparent hover:text-[#183C86]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-6 text-[10px] text-[#4B5563]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-emerald-600" />
            100% RBI Compliant Payouts
          </span>

          <span className="flex items-center gap-1.5">
            <Headset size={12} />
            Support Desk
          </span>
        </div>
      </div>
    </div>
  );
};

export default AccountNavigation;
