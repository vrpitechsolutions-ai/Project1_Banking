import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Bell,
  Camera,
  Check,
  ChevronDown,
  Headphones,
  LayoutGrid,
  Menu,
  Mic,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import type { NavTabId } from "./navigationData";

interface HeaderProps {
  walletBalance?: number;
  onAddMoney?: (amount: number) => void;
  userName?: string;
  userInitials?: string;
  onLogoClick?: () => void;
  onServiceSelect?: (tabId: NavTabId, label: string) => void;
  onSearch?: (query: string, category: string) => void;
  onProfileAction?: (label: string) => void;
  onSignOut?: () => void;
}

export interface DesktopProfileColumnProps {
  userName?: string;
  userInitials?: string;
  onProfileAction?: (label: string) => void;
  onSignOut?: () => void;
}

type OpenPopover =
  | "services"
  | "category"
  | "notifications"
  | "support"
  | "settings"
  | "profile"
  | null;

type OpenModal = "qr" | "wallet" | "voice" | "visual" | null;

interface ServiceItem {
  label: string;
  tabId: NavTabId;
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
}

const SERVICE_MENU: ServiceItem[] = [
  { label: "E-Commerce & E-Kart", tabId: "ecommerce" },
  { label: "UPI & Bill Payments", tabId: "financial-services" },
  { label: "Instant Loans & Credit", tabId: "financial-services" },
  { label: "Fixed Deposits & Gold", tabId: "financial-services" },
  { label: "Insurance & Mutual Funds", tabId: "financial-services" },
  { label: "Gift Cards & Vouchers", tabId: "gift-cards" },
  { label: "Track E-Kart Orders", tabId: "ekart" },
];

const CATEGORIES = [
  "All Categories",
  "Electronics",
  "Mobiles & Tablets",
  "Home & Kitchen",
  "Financial Services",
  "Gold & Wealth",
  "Gift Cards",
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "₹250 RuPay cashback credited to Bharat Pay Wallet",
    time: "12 mins ago",
    read: false,
  },
  {
    id: "n2",
    title: "AutoPay mandate reminder: ₹1,499 scheduled for 05 Nov",
    time: "2 hrs ago",
    read: false,
  },
  {
    id: "n3",
    title: "Your E-Kart order is out for delivery today",
    time: "5 hrs ago",
    read: false,
  },
];

const PROFILE_OPTIONS = [
  "My Profile & KYC",
  "Orders & Returns",
  "UPI Mandates",
  "Sign Out",
];

export function DesktopProfileColumn({
  userName = "Rajesh S.",
  userInitials = "RS",
  onProfileAction,
  onSignOut,
}: DesktopProfileColumnProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return undefined;

    function handleClickOutside(event: MouseEvent) {
      if (
        columnRef.current &&
        event.target instanceof Node &&
        !columnRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  return (
    <div
      ref={columnRef}
      className="relative z-40 hidden shrink-0 bg-[#F7F9FC] lg:flex lg:flex-col lg:justify-start"
    >
      <div className="flex h-[53px] items-center pl-2.5 pr-4 xl:h-[55px] xl:pl-3 xl:pr-6">
        {/* Taller, sharper vertical bar separating header controls from Verified KYC section */}
        <span
          aria-hidden="true"
          className="mr-3 h-10 w-px shrink-0 bg-[#CBD5E1] xl:mr-3.5"
        />

        <button
          type="button"
          onClick={() => setProfileOpen((prev) => !prev)}
          aria-expanded={profileOpen}
          aria-label="Account profile menu"
          className="flex cursor-pointer items-center gap-1.5 rounded-lg p-0.5 pr-1 text-left transition-colors hover:bg-white/70 xl:gap-2"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0E3272] text-[10.5px] font-bold text-white xl:h-8 xl:w-8 xl:text-[11px]">
            {userInitials}
          </span>
          <div className="leading-[1.2]">
            <div className="whitespace-nowrap text-[9.5px] font-medium text-[#64748B] xl:text-[10px]">
              Verified KYC
            </div>
            <div className="whitespace-nowrap text-[11px] font-bold text-[#0F172A] xl:text-[12px] 2xl:text-[13px]">
              Namaste, {userName}
            </div>
          </div>
          <ChevronDown className="ml-0.5 h-3 w-3 shrink-0 text-[#64748B] xl:h-3.5 xl:w-3.5" />
        </button>
      </div>

      {profileOpen && (
        <div className="absolute right-4 top-[53px] z-50 w-52 rounded-lg border border-[#E2E8F0] bg-white py-1.5 shadow-lg xl:right-6 xl:top-[55px]">
          {PROFILE_OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setProfileOpen(false);
                if (item === "Sign Out") {
                  onSignOut?.();
                } else {
                  onProfileAction?.(item);
                }
              }}
              className={`block w-full cursor-pointer px-3.5 py-2 text-left text-[13px] transition-colors ${
                item === "Sign Out"
                  ? "border-t border-[#F1F5F9] font-medium text-red-600 hover:bg-red-50"
                  : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B2562]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Header({
  walletBalance,
  onAddMoney,
  userName = "Rajesh S.",
  userInitials = "RS",
  onLogoClick,
  onServiceSelect,
  onSearch,
  onProfileAction,
  onSignOut,
}: HeaderProps) {
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);
  const [openModal, setOpenModal] = useState<OpenModal>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [internalWallet, setInternalWallet] = useState(12450);
  const [amountInput, setAmountInput] = useState("1000");
  const [walletError, setWalletError] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [upiAlerts, setUpiAlerts] = useState(true);
  const [smsUpdates, setSmsUpdates] = useState(true);

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentWallet = walletBalance ?? internalWallet;
  const unreadCount = notifications.filter((item) => !item.read).length;

  const formattedWallet = `₹${currentWallet.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(currentWallet) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setOpenPopover(null);
        setMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPopover(null);
        setMobileMenuOpen(false);
        setOpenModal(null);
        setWalletError("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function togglePopover(target: Exclude<OpenPopover, null>) {
    setMobileMenuOpen(false);
    setOpenPopover((prev) => (prev === target ? null : target));
  }

  function handleToggleMobileMenu() {
    setOpenPopover(null);
    setMobileMenuOpen((prev) => !prev);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpenPopover(null);
    setMobileMenuOpen(false);
    onSearch?.(searchQuery.trim(), selectedCategory);
  }

  function handleClearSearch() {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }

  function handleAddMoneySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 500000) {
      setWalletError("Enter an amount between ₹1 and ₹5,00,000.");
      return;
    }

    setWalletError("");
    if (walletBalance === undefined) {
      setInternalWallet((prev) => prev + parsed);
    }
    onAddMoney?.(parsed);
    setAmountInput("1000");
    setOpenModal(null);
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  function closeModal() {
    setOpenModal(null);
    setWalletError("");
  }

  function openModalClean(modal: Exclude<OpenModal, null>) {
    setOpenPopover(null);
    setMobileMenuOpen(false);
    setWalletError("");
    setOpenModal(modal);
  }

  return (
    <>
      {/* Mobile backdrop behind open popovers or drawer */}
      {(openPopover || mobileMenuOpen) && (
        <div
          aria-hidden="true"
          onClick={() => {
            setOpenPopover(null);
            setMobileMenuOpen(false);
          }}
          className="fixed inset-0 z-30 bg-slate-900/25 sm:hidden"
        />
      )}

      <header
        ref={headerRef}
        className="relative z-40 w-full border-b border-[#E2E8F0] bg-white"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2 sm:px-4 sm:py-2.5 lg:flex-nowrap lg:items-center lg:justify-between lg:gap-x-1.5 lg:py-2 lg:pl-3 lg:pr-2 xl:gap-x-2.5 xl:pl-5 xl:pr-3 2xl:gap-x-3.5 2xl:pl-6 2xl:pr-4">
          {/* 1. BRAND LOGO (Exact Figma Position 1) */}
          <button
            type="button"
            onClick={() => {
              setOpenPopover(null);
              setMobileMenuOpen(false);
              onLogoClick?.();
            }}
            className="order-1 flex min-w-0 shrink-0 cursor-pointer items-center gap-1.5 text-left focus:outline-none sm:gap-2 lg:order-1 lg:gap-1.5 xl:gap-2.5"
          >
            {/* Compact badge icon for ultra-narrow phones (<360px) */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="shrink-0 min-[360px]:hidden"
            >
              <rect x="0" y="1" width="16" height="16" rx="3.5" fill="#103981" />
              <rect x="3.5" y="4.8" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
              <rect x="3.5" y="8.2" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
              <rect x="3.5" y="11.6" width="6.5" height="1.6" rx="0.8" fill="#FFFFFF" />
            </svg>

            {/* Full navy 3-bar badge + stacked BHARAT / COMMERCE lockup (>=360px) */}
            <svg
              width="56"
              height="17"
              viewBox="0 0 60 18"
              fill="none"
              aria-hidden="true"
              className="hidden h-[15px] w-auto shrink-0 min-[360px]:block sm:h-[16px] lg:h-[15px] xl:h-[17px]"
            >
              <rect x="0" y="1" width="16" height="16" rx="3.5" fill="#103981" />
              <rect x="3.5" y="4.8" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
              <rect x="3.5" y="8.2" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
              <rect x="3.5" y="11.6" width="6.5" height="1.6" rx="0.8" fill="#FFFFFF" />
              <text
                x="19.5"
                y="8.2"
                fill="#103981"
                fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
                fontSize="6.6"
                fontWeight="800"
                letterSpacing="0.3"
              >
                BHARAT
              </text>
              <text
                x="19.5"
                y="14.7"
                fill="#F08A00"
                fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
                fontSize="5.4"
                fontWeight="800"
                letterSpacing="0.15"
              >
                COMMERCE
              </text>
            </svg>

            {/* Title + amber subtitle with matching solid dots */}
            <div className="leading-none">
              <div className="whitespace-nowrap text-[13px] font-bold tracking-[-0.02em] text-[#0B2562] min-[380px]:text-[14px] sm:text-[15px] lg:text-[13px] xl:text-[15px] 2xl:text-[17px]">
                Bharat Commerce &amp; Pay
              </div>
              <div className="mt-[3px] flex items-center gap-[4px] whitespace-nowrap text-[7.5px] font-semibold uppercase tracking-[0.06em] text-[#F08A00] min-[380px]:gap-[5px] min-[380px]:text-[8px] lg:gap-[4px] lg:text-[7.5px] xl:gap-[5px] xl:text-[8px] 2xl:text-[9px]">
                <span>COMMERCE</span>
                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-[2.5px] shrink-0 rounded-full bg-[#F08A00]"
                />
                <span>PAY</span>
                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-[2.5px] shrink-0 rounded-full bg-[#F08A00]"
                />
                <span>WEALTH</span>
              </div>
            </div>
          </button>

          {/* 2. ALL SERVICES (Hidden in drawer on mobile, Row 2 on tablet, Position 2 on >=1024px) */}
          <div className="relative order-4 hidden shrink-0 sm:block lg:order-2">
            <button
              type="button"
              onClick={() => togglePopover("services")}
              aria-expanded={openPopover === "services"}
              className="flex h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-medium text-[#1E293B] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] lg:h-[36px] lg:gap-1 lg:px-2 lg:text-[11px] xl:h-[38px] xl:gap-1.5 xl:px-2.5 xl:text-[12px] 2xl:px-3 2xl:text-[13px]"
            >
              <LayoutGrid className="h-[14px] w-[14px] shrink-0 text-[#0B2562] lg:h-[13px] lg:w-[13px] xl:h-[14px] xl:w-[14px]" />
              <span>All Services</span>
              <ChevronDown className="h-3 w-3 shrink-0 text-[#64748B]" />
            </button>

            {openPopover === "services" && (
              <div className="absolute left-0 top-full z-50 mt-1.5 w-56 rounded-lg border border-[#E2E8F0] bg-white py-1.5 shadow-lg">
                {SERVICE_MENU.map((service) => (
                  <button
                    key={service.label}
                    type="button"
                    onClick={() => {
                      setOpenPopover(null);
                      onServiceSelect?.(service.tabId, service.label);
                    }}
                    className="block w-full cursor-pointer px-3.5 py-2 text-left text-[13px] text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B2562]"
                  >
                    {service.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. SEARCH BAR (Full width Row 2 on mobile, paired Row 2 on tablet, Position 3 on >=1024px) */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative order-3 flex h-[40px] w-full min-w-0 items-stretch rounded-lg border border-[#CBD5E1] bg-white transition-colors focus-within:border-[#0B2562] focus-within:ring-1 focus-within:ring-[#0B2562]/20 sm:order-5 sm:h-[38px] sm:flex-1 lg:order-3 lg:h-[36px] lg:w-auto lg:min-w-[205px] lg:max-w-[420px] xl:h-[38px] xl:max-w-[400px] 2xl:max-w-[440px]"
          >
            {/* 2-line Category Picker */}
            <div className="relative shrink-0 border-r border-[#CBD5E1]">
              <button
                type="button"
                onClick={() => togglePopover("category")}
                aria-expanded={openPopover === "category"}
                className="flex h-full w-[74px] cursor-pointer items-center justify-between gap-0.5 rounded-l-[7px] bg-[#F8FAFC] px-1.5 text-left text-[10.5px] font-medium leading-[1.12] text-[#334155] hover:bg-[#F1F5F9] sm:w-[84px] sm:gap-1 sm:px-2 sm:text-[11px] lg:w-[74px] lg:gap-0.5 lg:px-1.5 lg:text-[10px] xl:w-[84px] xl:gap-1 xl:px-2 xl:text-[11px] 2xl:w-[92px] 2xl:px-2.5 2xl:text-[11.5px]"
              >
                {selectedCategory === "All Categories" ? (
                  <span>
                    All
                    <br />
                    Categories
                  </span>
                ) : (
                  <span className="line-clamp-2">{selectedCategory}</span>
                )}
                <svg
                  width="7"
                  height="4"
                  viewBox="0 0 7 4"
                  fill="#475569"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path d="M0 0L3.5 4L7 0H0Z" />
                </svg>
              </button>

              {openPopover === "category" && (
                <div className="fixed inset-x-3 top-[106px] z-50 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-xl sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-1.5 sm:w-52 sm:rounded-lg sm:shadow-lg">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setOpenPopover(null);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B2562] sm:px-3 sm:py-1.5"
                    >
                      <span>{category}</span>
                      {selectedCategory === category && (
                        <Check className="h-3.5 w-3.5 text-[#0B2562]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Input + Quick Action Icons */}
            <div className="flex min-w-0 flex-1 items-center gap-1 px-2 lg:px-1.5 xl:px-2">
              <Search className="h-[15px] w-[15px] shrink-0 text-[#475569] lg:h-[14px] lg:w-[14px] xl:h-[15px] xl:w-[15px]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products, UPI, bills"
                className="min-w-[24px] flex-1 bg-transparent text-[16px] text-[#0F172A] focus:outline-none sm:text-[13px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="shrink-0 cursor-pointer rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => openModalClean("voice")}
                aria-label="Voice search"
                className="hidden shrink-0 cursor-pointer rounded p-0.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] min-[380px]:inline-flex"
              >
                <Mic className="h-[15px] w-[15px] lg:h-[14px] lg:w-[14px] xl:h-[15px] xl:w-[15px]" />
              </button>
              <button
                type="button"
                onClick={() => openModalClean("visual")}
                aria-label="Visual search"
                className="hidden shrink-0 cursor-pointer rounded p-0.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] min-[380px]:inline-flex"
              >
                <Camera className="h-[15px] w-[15px] lg:h-[14px] lg:w-[14px] xl:h-[15px] xl:w-[15px]" />
              </button>
            </div>

            {/* Submit Search Button */}
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-r-[7px] bg-[#163A7D] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#0E2E68] sm:px-3.5 lg:px-2.5 lg:text-[11px] xl:px-4 xl:text-[12px] 2xl:px-5 2xl:text-[13px]"
            >
              Search
            </button>
          </form>

          {/* 4. SCAN QR & WALLET (50/50 Row 3 on mobile, Row 1 R on tablet, Position 4 on >=1024px) */}
          <div className="order-4 grid w-full grid-cols-2 gap-2 sm:order-2 sm:ml-auto sm:flex sm:w-auto sm:shrink-0 sm:items-center sm:gap-2 lg:order-4 lg:ml-0 lg:gap-1.5 xl:gap-2.5 2xl:gap-3.5">
            <button
              type="button"
              onClick={() => openModalClean("qr")}
              className="flex h-[38px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#7D93BD] bg-white px-2.5 text-[12px] font-semibold text-[#0B2562] transition-colors hover:bg-[#F4F7FC] sm:w-auto sm:justify-start lg:h-[36px] lg:gap-1 lg:px-2 lg:text-[11px] xl:h-[38px] xl:gap-1.5 xl:px-3 xl:text-[12px] 2xl:px-3.5 2xl:text-[13px]"
            >
              <QrCode className="h-[15px] w-[15px] shrink-0 text-[#0B2562] lg:h-[14px] lg:w-[14px] xl:h-[15px] xl:w-[15px]" />
              <span>Scan QR</span>
            </button>

            <div className="flex h-[38px] w-full shrink-0 items-center justify-between gap-1.5 rounded-lg border border-[#C5D0E0] bg-[#F6F8FC] px-2.5 sm:w-auto sm:justify-start sm:px-2 lg:h-[36px] lg:gap-1 lg:px-1.5 xl:h-[38px] xl:gap-2 xl:px-2.5">
              <div className="flex min-w-0 items-center gap-1.5 lg:gap-1 xl:gap-1.5">
                <Wallet className="h-[15px] w-[15px] shrink-0 text-[#0B2562] lg:h-[14px] lg:w-[14px] xl:h-[15px] xl:w-[15px]" />
                <div className="leading-[1.15]">
                  <div className="text-[9.5px] font-medium text-[#64748B] lg:text-[9px] xl:text-[9.5px]">
                    Wallet
                  </div>
                  <div className="whitespace-nowrap text-[12px] font-bold text-[#0B2562] tabular-nums lg:text-[11px] xl:text-[12px] 2xl:text-[13px]">
                    {formattedWallet}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openModalClean("wallet")}
                aria-label="Add money to wallet"
                className="flex h-[20px] w-[20px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F59E0B] bg-[#FEF9E7] text-[#D97706] transition-colors hover:bg-[#FEF3C7] sm:ml-0.5 sm:h-[19px] sm:w-[19px] lg:ml-0 lg:h-[18px] lg:w-[18px] xl:ml-0.5 xl:h-[19px] xl:w-[19px]"
              >
                <Plus className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* 5. UTILITIES + MOBILE/TABLET PROFILE & HAMBURGER (Desktop profile moves to DesktopProfileColumn) */}
          <div className="order-2 ml-auto flex shrink-0 items-center gap-0.5 sm:order-3 sm:ml-0 lg:order-5 lg:gap-0.5 xl:gap-1">
            {/* Notifications */}
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() => togglePopover("notifications")}
                aria-expanded={openPopover === "notifications"}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative cursor-pointer rounded-full p-2 text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] sm:p-1.5 lg:p-1 xl:p-1.5 2xl:p-2"
              >
                <Bell className="h-[18px] w-[18px] sm:h-[17px] sm:w-[17px] lg:h-[16px] lg:w-[16px] xl:h-[17px] xl:w-[17px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[9px] font-bold leading-none text-white sm:right-0.5 sm:top-0.5 lg:right-0 lg:top-0 xl:right-0.5 xl:top-0.5">
                    {unreadCount}
                  </span>
                )}
              </button>

              {openPopover === "notifications" && (
                <div className="fixed inset-x-3 top-[58px] z-50 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-72 sm:p-3 sm:shadow-lg">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#0F172A] sm:text-[12px]">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="cursor-pointer text-[11px] font-semibold text-[#0B2562] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#F1F5F9]">
                    {notifications.map((item) => (
                      <div key={item.id} className="py-2 text-left">
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                              item.read ? "bg-transparent" : "bg-[#0B2562]"
                            }`}
                          />
                          <div>
                            <p
                              className={`text-[12px] leading-snug ${
                                item.read
                                  ? "text-[#64748B]"
                                  : "font-medium text-[#0F172A]"
                              }`}
                            >
                              {item.title}
                            </p>
                            <span className="text-[10.5px] text-[#94A3B8]">
                              {item.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Support (Hidden on mobile inside hamburger drawer) */}
            <div className="relative hidden items-center sm:flex">
              <button
                type="button"
                onClick={() => togglePopover("support")}
                aria-expanded={openPopover === "support"}
                aria-label="Customer support"
                className="cursor-pointer rounded-full p-1.5 text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:p-1 xl:p-1.5 2xl:p-2"
              >
                <Headphones className="h-[17px] w-[17px] lg:h-[16px] lg:w-[16px] xl:h-[17px] xl:w-[17px]" />
              </button>

              {openPopover === "support" && (
                <div className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-lg">
                  <h3 className="text-[12px] font-bold text-[#0F172A]">
                    24×7 Pan-India Help Desk
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
                    Need help with UPI, wallet limits, or E-Kart delivery?
                  </p>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPopover(null);
                        onProfileAction?.("Live Chat support");
                      }}
                      className="w-full cursor-pointer rounded-lg bg-[#0E3272] py-1.5 text-[12px] font-semibold text-white hover:bg-[#0B2562]"
                    >
                      Start Live Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenPopover(null);
                        onProfileAction?.("Raise a Support Ticket");
                      }}
                      className="w-full cursor-pointer rounded-lg border border-[#CBD5E1] py-1.5 text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                    >
                      Raise a Ticket
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Settings (Hidden on mobile inside hamburger drawer) */}
            <div className="relative hidden items-center sm:flex">
              <button
                type="button"
                onClick={() => togglePopover("settings")}
                aria-expanded={openPopover === "settings"}
                aria-label="Settings"
                className="cursor-pointer rounded-full p-1.5 text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:p-1 xl:p-1.5 2xl:p-2"
              >
                <Settings className="h-[17px] w-[17px] lg:h-[16px] lg:w-[16px] xl:h-[17px] xl:w-[17px]" />
              </button>

              {openPopover === "settings" && (
                <div className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-lg">
                  <h3 className="text-[12px] font-bold text-[#0F172A]">
                    Quick Settings
                  </h3>
                  <div className="mt-2.5 space-y-2.5 text-[12px]">
                    <label className="flex cursor-pointer items-center justify-between text-[#334155]">
                      <span>UPI Payment Alerts</span>
                      <input
                        type="checkbox"
                        checked={upiAlerts}
                        onChange={(event) => setUpiAlerts(event.target.checked)}
                        className="h-3.5 w-3.5 accent-[#0B2562]"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between text-[#334155]">
                      <span>Order SMS Updates</span>
                      <input
                        type="checkbox"
                        checked={smsUpdates}
                        onChange={(event) => setSmsUpdates(event.target.checked)}
                        className="h-3.5 w-3.5 accent-[#0B2562]"
                      />
                    </label>
                    <div className="flex items-center gap-1.5 border-t border-[#F1F5F9] pt-2 text-[11px] text-[#15803D]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>KYC Verified Account</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Block (Mobile & Tablet only — Desktop uses DesktopProfileColumn) */}
            <div className="relative flex items-center sm:ml-0.5 lg:hidden">
              <button
                type="button"
                onClick={() => togglePopover("profile")}
                aria-expanded={openPopover === "profile"}
                aria-label="Account profile menu"
                className="flex cursor-pointer items-center gap-2 rounded-lg p-0.5 text-left transition-colors hover:bg-[#F8FAFC]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0E3272] text-[11px] font-bold text-white">
                  {userInitials}
                </span>
              </button>

              {openPopover === "profile" && (
                <div className="fixed inset-x-3 top-[58px] z-50 rounded-xl border border-[#E2E8F0] bg-white py-2 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-52 sm:rounded-lg sm:py-1.5 sm:shadow-lg">
                  <div className="border-b border-[#F1F5F9] px-3.5 pb-2 pt-0.5">
                    <div className="text-[10px] font-medium text-[#64748B]">
                      Verified KYC
                    </div>
                    <div className="text-[13px] font-bold text-[#0F172A]">
                      Namaste, {userName}
                    </div>
                  </div>
                  {PROFILE_OPTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setOpenPopover(null);
                        if (item === "Sign Out") {
                          onSignOut?.();
                        } else {
                          onProfileAction?.(item);
                        }
                      }}
                      className={`block w-full cursor-pointer px-3.5 py-2 text-left text-[13px] transition-colors ${
                        item === "Sign Out"
                          ? "border-t border-[#F1F5F9] font-medium text-red-600 hover:bg-red-50"
                          : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B2562]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button (<sm only) */}
            <button
              type="button"
              onClick={handleToggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="ml-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#0B2562] transition-colors hover:bg-[#F1F5F9] sm:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER (<sm) */}
        {mobileMenuOpen && (
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-160px)] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 pb-5 pt-3 shadow-2xl sm:hidden">
            {/* Verified KYC Card */}
            <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E3272] text-[12px] font-bold text-white">
                  {userInitials}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[13px] font-bold text-[#0F172A]">
                    Namaste, {userName}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#15803D]">
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    <span>Verified KYC</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut?.();
                }}
                className="shrink-0 cursor-pointer rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </div>

            {/* All Services List */}
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#64748B]">
                <LayoutGrid className="h-3.5 w-3.5 text-[#0B2562]" />
                <span>All Services</span>
              </div>
              <div className="grid grid-cols-1 gap-1">
                {SERVICE_MENU.map((service) => (
                  <button
                    key={service.label}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onServiceSelect?.(service.tabId, service.label);
                    }}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[#1E293B] hover:bg-[#F1F5F9] hover:text-[#0B2562]"
                  >
                    {service.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Voice & Visual Search */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1F5F9] pt-3">
              <button
                type="button"
                onClick={() => openModalClean("voice")}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] py-2 text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                <Mic className="h-4 w-4 text-[#0B2562]" />
                <span>Voice Search</span>
              </button>
              <button
                type="button"
                onClick={() => openModalClean("visual")}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] py-2 text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                <Camera className="h-4 w-4 text-[#0B2562]" />
                <span>Visual Search</span>
              </button>
            </div>

            {/* Quick Settings */}
            <div className="mt-4 space-y-2.5 border-t border-[#F1F5F9] pt-3 text-[13px]">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#64748B]">
                Quick Settings
              </div>
              <label className="flex cursor-pointer items-center justify-between text-[#334155]">
                <span>UPI Payment Alerts</span>
                <input
                  type="checkbox"
                  checked={upiAlerts}
                  onChange={(event) => setUpiAlerts(event.target.checked)}
                  className="h-4 w-4 accent-[#0B2562]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between text-[#334155]">
                <span>Order SMS Updates</span>
                <input
                  type="checkbox"
                  checked={smsUpdates}
                  onChange={(event) => setSmsUpdates(event.target.checked)}
                  className="h-4 w-4 accent-[#0B2562]"
                />
              </label>
            </div>

            {/* Support */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1F5F9] pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onProfileAction?.("Live Chat support");
                }}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0E3272] py-2 text-[12px] font-semibold text-white hover:bg-[#0B2562]"
              >
                <Headphones className="h-3.5 w-3.5" />
                <span>Live Chat</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onProfileAction?.("Raise a Support Ticket");
                }}
                className="cursor-pointer rounded-lg border border-[#CBD5E1] py-2 text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                Raise a Ticket
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MODALS */}
      {openModal === "qr" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scan QR Code"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                Scan any UPI / Bharat QR
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex h-44 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#0B2562]/40 bg-[#F8FAFC] text-center">
              <QrCode className="h-14 w-14 text-[#0B2562]" />
              <p className="mt-2 text-xs text-[#64748B]">
                Camera scanner connects here
              </p>
            </div>
          </div>
        </div>
      )}

      {openModal === "wallet" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Money to Wallet"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <form
            onSubmit={handleAddMoneySubmit}
            className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                Add Money to Wallet
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Current balance: <strong>{formattedWallet}</strong>
            </p>
            <label
              htmlFor="wallet-add-amount"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Amount (INR)
            </label>
            <input
              id="wallet-add-amount"
              type="number"
              inputMode="numeric"
              min={1}
              max={500000}
              step={1}
              autoFocus
              value={amountInput}
              onChange={(event) => {
                setAmountInput(event.target.value);
                setWalletError("");
              }}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            {walletError && (
              <p className="mt-1.5 text-[11px] text-red-600">{walletError}</p>
            )}
            <div className="mt-3 flex gap-2">
              {["500", "1000", "2000"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountInput(preset);
                    setWalletError("");
                  }}
                  className="flex-1 cursor-pointer rounded-md border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                >
                  +₹{preset}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              Add to Bharat Pay Wallet
            </button>
          </form>
        </div>
      )}

      {openModal === "voice" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Voice Search"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 text-center shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                Voice Search
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B2562]">
              <Mic className="h-7 w-7" />
            </div>
            <p className="mt-3 text-xs text-[#64748B]">
              Connect browser SpeechRecognition API here to search products,
              bills, or UPI actions by voice.
            </p>
          </div>
        </div>
      )}

      {openModal === "visual" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visual Search"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 text-center shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                Visual Search
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B2562]">
              <Camera className="h-7 w-7" />
            </div>
            <p className="mt-3 text-xs text-[#64748B]">
              Upload or capture a product photo here once your image-search
              endpoint is connected.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
