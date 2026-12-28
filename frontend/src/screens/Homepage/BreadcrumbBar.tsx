import { NAV_ITEMS } from "./navigationData";
import type { NavTabId } from "./navigationData";

interface BreadcrumbBarProps {
  activeTab: NavTabId;
  onHomeClick?: () => void;
}

export default function BreadcrumbBar({
  activeTab,
  onHomeClick,
}: BreadcrumbBarProps) {
  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="w-full border-b border-[#E5E7EB] bg-[#F1F5F9]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-1.5 px-3 py-2 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-4 sm:text-[12px] lg:px-6">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[#64748B]">
          <button
            type="button"
            onClick={onHomeClick}
            className="cursor-pointer hover:text-[#0B2562]"
          >
            Home
          </button>
          <span className="text-[#CBD5E1]">/</span>
          <span>Unified Super-App Hub</span>
          <span className="text-[#CBD5E1]">/</span>
          <span className="font-semibold text-[#0F172A]">
            {activeItem.breadcrumb}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 font-semibold text-[#15803D]">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#22C55E]"
            />
            UPI Server: 100% Operational
          </span>
          <span className="font-medium text-[#64748B]">
            RuPay &amp; BHIM Enabled
          </span>
        </div>
      </div>
    </div>
  );
}
