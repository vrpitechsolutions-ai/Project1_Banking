import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bell,
  Camera,
  ChevronDown,
  Grid2X2,
  Headphones,
  Home,
  MapPin,
  Menu,
  Mic,
  Plus,
  QrCode,
  Search,
  Settings,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react";
import { BrandSymbol } from "../BrandLogo";
 
type HomeHeaderProps = {
  userName: string;
  userInitials: string;
  category: string;
  cartCount: number;
  onCategoryChange: (category: string) => void;
  onSearch: (query: string) => void;
  onCartOpen: () => void;
  onOpenQr: () => void;
  onAction: (title: string, message: string) => void;
  onSignOut: () => void;
  onOpenProfile: () => void;
  onOpenPayments?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  onOpenHelpDesk?: () => void;
  onOpenEkart?: () => void;
  onOpenReferral?: () => void;
};
 
const categoryOptions = [
  "All categories",
  "Audio & Electronics",
  "Mobiles & Tablets",
  "Home & Kitchen",
  "Kitchen & Dining",
];
 
const serviceOptions = [
  { title: "Send Money (UPI)", target: "instant-services" },
  { title: "Scan Any QR", target: "instant-services" },
  { title: "Utility Bills", target: "instant-services" },
  { title: "Instant Loans", target: "wealth-hub" },
  { title: "Fixed Deposit", target: "wealth-hub" },
  { title: "Insurance", target: "instant-services" },
  { title: "Mutual Funds", target: "instant-services" },
];
 
const navigation = [
  { label: "Home", target: "home" },
  { label: "E-Commerce", target: "ecommerce" },
  { label: "Buy Products", target: "buy-products" },
  { label: "Referral", target: "referral" },
  { label: "FINTECH", target: "fintech" },
  { label: "Bank Accounts", target: "bank-accounts" },
  { label: "Gift Cards", target: "gift-cards" },
  { label: "E-Kart", target: "e-kart" },
];
 
type OpenPanel =
  | "services"
  | "categories"
  | "wallet"
  | "notifications"
  | "settings"
  | "profile"
  | null;
 
function HomeHeader({
  userName,
  userInitials,
  category,
  cartCount,
  onCategoryChange,
  onSearch,
  onCartOpen,
  onOpenQr,
  onAction,
  onSignOut,
  onOpenProfile,
  onOpenPayments,
  onOpenGiftVouchers,
  onOpenBillsUpi,
  onOpenBankAccounts,
  onOpenHelpDesk,
  onOpenEkart,
  onOpenReferral,
}: HomeHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [searchText, setSearchText] = useState("");
  const [activeNav, setActiveNav] = useState("home");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [location, setLocation] = useState("New Delhi 110001");
  const [locationDraft, setLocationDraft] = useState(location);
  const [locationOpen, setLocationOpen] = useState(false);
 
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setOpenPanel(null);
        setMobileNavOpen(false);
        setLocationOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPanel(null);
        setMobileNavOpen(false);
        setLocationOpen(false);
      }
    };
 
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
 
  const togglePanel = (panel: Exclude<OpenPanel, null>) => {
    setOpenPanel((current) => (current === panel ? null : panel));
  };
 
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(searchText.trim());
    document
      .getElementById("buy-products")
      ?.scrollIntoView({ behavior: "smooth" });
  };
 
  const goToSection = (target: string) => {
    setOpenPanel(null);
    setMobileNavOpen(false);

    if (target === "referral" && onOpenReferral) {
      setActiveNav("referral");
      onOpenReferral();
      return;
    }

    if (target === "fintech" && onOpenPayments) {
      onOpenPayments();
      return;
    }

    if (target === "gift-cards" && onOpenGiftVouchers) {
      onOpenGiftVouchers();
      return;
    }

    if (target === "financial-services" && onOpenBillsUpi) {
      onOpenBillsUpi();
      return;
    }

    if (target === "bank-accounts" && onOpenBankAccounts) {
      onOpenBankAccounts();
      return;
    }

    setActiveNav(target);

    document
      .getElementById(target)
      ?.scrollIntoView({ behavior: "smooth" });
  };
    if (target === "e-kart" && onOpenEkart) {
      setOpenPanel(null);
      setMobileNavOpen(false);
      setActiveNav(target);
      onOpenEkart();
      return;
    }
    setOpenPanel(null);
    setMobileNavOpen(false);
    setActiveNav(target);
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });

    document
      .getElementById(target)
      ?.scrollIntoView({ behavior: "smooth" });
  };
 
  const iconButtonClass =
    "relative shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-slate-600 transition hover:bg-blue-50 hover:text-blue-800 sm:px-2";
 
  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm"
      >
        <div className="relative w-full px-3">
          <div className="flex min-h-[58px] items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => goToSection("home")}
              className="flex shrink-0 items-center gap-2.5 text-left"
              aria-label="Bharat Commerce & Pay home"
            >
              <BrandSymbol />
              <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap text-[13px] font-bold tracking-tight text-[#082b73] sm:text-sm">
                  Bharat Commerce & Pay
                </span>
                <span className="mt-0.5 whitespace-nowrap text-[8px] font-semibold uppercase tracking-[0.04em] text-amber-600">
                  Commerce · Pay · Wealth
                </span>
              </span>
            </button>
 
            <button
              type="button"
              aria-expanded={openPanel === "services"}
              onClick={() => togglePanel("services")}
              className={`hidden shrink-0 items-center gap-1 rounded-md border border-slate-300 px-2 py-2 text-[10px] font-semibold transition lg:inline-flex ${
                openPanel === "services"
                  ? "bg-blue-50 text-blue-800"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Grid2X2 className="h-3.5 w-3.5 text-[#0b2f78]" />
              All Services
              <ChevronDown className="h-3 w-3" />
            </button>
 
            <form
              onSubmit={handleSearch}
              role="search"
              className="ml-auto flex min-w-0 flex-1 items-center overflow-hidden rounded-md border border-slate-300 bg-white focus-within:border-blue-500"
            >
              <button
                type="button"
                aria-expanded={openPanel === "categories"}
                onClick={() => togglePanel("categories")}
                className={`hidden shrink-0 items-center gap-1 self-stretch border-r border-slate-300 px-2 text-[9px] text-slate-700 transition hover:bg-slate-50 sm:inline-flex ${
                  openPanel === "categories" ? "bg-blue-50 text-blue-800" : ""
                }`}
              >
                <span className="leading-tight">
                  <span className="block text-[8px] text-slate-500">All</span>
                  <span className="block">Categories</span>
                </span>
                <ChevronDown className="h-3 w-3" />
              </button>

              <Search className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-400" />

              <input
                autoFocus
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search products, brands and more"
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[11px] text-slate-800 border-0 outline-none focus:outline-none focus:ring-0 placeholder:text-slate-400"
              />

              <button
                type="button"
                title="Voice search"
                aria-label="Voice search"
                onClick={() =>
                  onAction(
                    "Voice search",
                    "Voice search is not integrated yet. You can use the search box instead.",
                  )
                }
                className="hidden shrink-0 p-1.5 text-slate-500 hover:text-blue-800 md:inline-flex"
              >
                <Mic className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                title="Search by image"
                aria-label="Search by image"
                onClick={() =>
                  onAction(
                    "Image search",
                    "Image search is not integrated yet. Try searching by product name.",
                  )
                }
                className="hidden shrink-0 p-1.5 text-slate-500 hover:text-blue-800 md:inline-flex"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>

              <button
                type="submit"
                className="h-full shrink-0 bg-[#0b2f78] px-3 py-2 text-[10px] font-bold text-white transition hover:bg-blue-800 sm:px-4"
              >
                Search
              </button>
            </form>
 
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                title="Scan QR code"
                aria-label="Scan QR code"
                onClick={onOpenQr}
                className="hidden shrink-0 items-center gap-1 rounded-md border border-blue-700 px-2 py-2 text-[10px] font-semibold text-blue-800 transition hover:bg-blue-50 lg:inline-flex"
              >
                <QrCode className="h-3.5 w-3.5" />
                Scan QR
              </button>

              <button
                type="button"
                aria-label="Wallet summary"
                aria-expanded={openPanel === "wallet"}
                onClick={() => togglePanel("wallet")}
                className="hidden shrink-0 items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-left transition hover:bg-slate-50 lg:inline-flex"
              >
                <Wallet className="h-3.5 w-3.5 text-[#0b2f78]" />
                <span className="flex flex-col leading-tight">
                  <span className="text-[8px] text-slate-500">Wallet</span>
                  <span className="text-[10px] font-bold text-[#0b2f78]">
                    ₹12,450
                  </span>
                </span>
                <Plus className="h-3.5 w-3.5 rounded-full border border-amber-500 p-0.5 text-amber-600" />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={openPanel === "notifications"}
                onClick={() => togglePanel("notifications")}
                className={`${iconButtonClass} hidden lg:inline-flex`}
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-0 top-0 flex h-3 min-w-3 items-center justify-center rounded-full bg-red-500 px-0.5 text-[7px] font-bold text-white">
                  0
                </span>
              </button>

              <button
                type="button"
                aria-label="Help Desk"
                title="Help Desk"
                onClick={() => {
                  setOpenPanel(null);
                  setMobileNavOpen(false);
                  onOpenHelpDesk?.();
                }}
                className={`${iconButtonClass} hidden lg:inline-flex`}
              >
                <Headphones className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Settings"
                aria-expanded={openPanel === "settings"}
                onClick={() => togglePanel("settings")}
                className={`${iconButtonClass} hidden lg:inline-flex`}
              >
                <Settings className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Shopping cart"
                onClick={onCartOpen}
                className={`${iconButtonClass} hidden xl:inline-flex`}
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-extrabold text-slate-900">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              </button>

              <button
                type="button"
                aria-label="Your profile"
                aria-expanded={openPanel === "profile"}
                onClick={() => togglePanel("profile")}
                className="ml-6 inline-flex shrink-0 items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-blue-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
                  {userInitials}
                </span>
                <span className="hidden lg:block">
                  <span className="block text-[10px] font-bold text-slate-800">
                    {userName}
                  </span>
                  <span className="block text-[8px] text-amber-700">
                    KYC pending
                  </span>
                </span>
                <ChevronDown className="hidden h-3 w-3 text-slate-400 lg:block" />
              </button>
            </div>
          </div>
 
          <div className="flex min-h-9 items-center gap-6 border-y border-blue-200 py-1">
            <nav className="ml-1 hidden min-w-0 flex-1 items-center justify-between lg:flex">
              {navigation.map((item) => (
                <button
                  type="button"
                  key={item.target}
                  onClick={() => goToSection(item.target)}
                  aria-current={activeNav === item.target ? "page" : undefined}
                  className={`home-nav-link relative whitespace-nowrap px-2 py-2 text-xs font-semibold transition-colors xl:text-[13px] ${
                    activeNav === item.target
                      ? "text-[#0b2f78]"
                      : "text-slate-600 hover:text-[#0b2f78]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
 
            <button
              type="button"
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
              className="ml-auto rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-800 lg:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              aria-label={`Delivery location: ${location}. Change`}
              onClick={() => {
                setLocationDraft(location);
                setLocationOpen((open) => !open);
              }}
              className="hidden shrink-0 items-center gap-1 rounded-md px-2 py-1 text-left text-xs text-slate-700 hover:bg-slate-50 lg:flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0b2f78]" />
              <span className="leading-tight">
                <span className="block text-[11px] text-slate-500">
                  Delivering to
                </span>
                <span className="font-semibold">{location}</span>
              </span>
              <span className="ml-1 rounded bg-blue-600 px-2 py-0.5 font-semibold text-white">
                Change
              </span>
            </button>
          </div>
 
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 py-1.5 text-[8px] text-slate-500 sm:text-[9px]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => goToSection("home")}
                className="font-semibold text-blue-800 hover:underline"
              >
                Home
              </button>
              <span>/</span>
              <span>Unified Super-App Hub</span>
              <span>/</span>
              <span>E-Commerce &amp; Referral Program</span>
              <span>E-Commerce & Financial Services</span>
            </div>

            <div className="flex items-center gap-1 font-semibold text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              UPI status: provider integration pending
              <span className="hidden sm:inline">· RuPay / BHIM pending</span>
            </div>
          </div>
 
          {mobileNavOpen && (
            <nav className="border-t border-slate-100 py-2 lg:hidden">
              <div className="mb-1 grid grid-cols-2 gap-1 lg:hidden">
                <button
                  type="button"
                  aria-expanded={openPanel === "services"}
                  onClick={() => togglePanel("services")}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  All Services
                </button>

                <button
                  type="button"
                  aria-expanded={openPanel === "categories"}
                  onClick={() => togglePanel("categories")}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  All Categories
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenQr();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Scan QR
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenHelpDesk?.();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-blue-800 hover:bg-blue-50"
                >
                  Help Desk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenHelpDesk?.();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-blue-800 hover:bg-blue-50"
                >
                  Help Desk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenHelpDesk?.();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-blue-800 hover:bg-blue-50"
                >
                  Help Desk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onAction(
                      "Voice search",
                      "Voice search is not integrated yet. You can use the search box instead.",
                    );
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Voice search
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onAction(
                      "Image search",
                      "Image search is not integrated yet. Try searching by product name.",
                    );
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Image search
                </button>

                {(["wallet", "notifications", "settings"] as const).map(
                  (panel) => (
                    <button
                      type="button"
                      key={panel}
                      aria-expanded={openPanel === panel}
                      onClick={() => togglePanel(panel)}
                      className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold capitalize text-slate-700 hover:bg-slate-50"
                    >
                      {panel}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onCartOpen();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Shopping cart ({cartCount})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {navigation.map((item) => (
                  <button
                    type="button"
                    key={item.target}
                    onClick={() => goToSection(item.target)}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                      activeNav === item.target
                        ? "bg-blue-50 text-blue-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.target === "home" && (
                      <Home className="mr-2 inline h-4 w-4" />
                    )}
                    {item.label}
                  </button>
                ))}
              </div>
            </nav>
          )}
 
          {locationOpen && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const nextLocation = locationDraft.trim();
                if (nextLocation) setLocation(nextLocation);
                setLocationOpen(false);
              }}
              className="home-popover-enter absolute right-3 top-full z-[60] mt-1 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-xl sm:right-5"
            >
              <label
                htmlFor="delivery-location"
                className="block text-xs font-semibold text-slate-700"
              >
                Delivery location
              </label>

              <input
                id="delivery-location"
                autoFocus
                value={locationDraft}
                onChange={(event) => setLocationDraft(event.target.value)}
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                placeholder="City or PIN code"
              />

              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLocationOpen(false)}
                  className="rounded-md px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-md bg-[#0b2f78] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Update
                </button>
              </div>
            </form>
          )}
 
          {openPanel && (
            <div className="absolute left-3 right-3 top-full z-[60] mx-auto mt-1 max-w-[1200px] sm:left-5 sm:right-5">
              {openPanel === "services" && (
                <div className="home-popover-enter ml-0 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-2 shadow-xl sm:ml-0">
                  <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Explore services
                  </p>

                  {serviceOptions.map((service) => (
                    <button
                      type="button"
                      key={service.title}
                      onClick={() => goToSection(service.target)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-800"
                    >
                      {service.title}
                      <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
 
              {openPanel === "categories" && (
                <div className="home-popover-enter ml-0 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Shop by category
                  </p>

                  {categoryOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => {
                        onCategoryChange(option);
                        setOpenPanel(null);
                        goToSection("buy-products");
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-blue-50 ${
                        category === option
                          ? "font-bold text-blue-800"
                          : "font-medium text-slate-700"
                      }`}
                    >
                      {option}
                      {category === option && (
                        <span className="h-2 w-2 rounded-full bg-blue-700" />
                      )}
                    </button>
                  ))}
                </div>
              )}
 
              {openPanel === "wallet" && (
                <div className="home-popover-enter ml-auto w-full max-w-xs rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Bharat Pay Wallet
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-slate-900">
                        ₹12,450.00
                      </p>
                    </div>
                    <Wallet className="h-5 w-5 text-blue-700" />
                  </div>

                  <p className="mt-2 text-[10px] text-amber-700">
                    Illustrative balance · wallet provider not connected
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onAction(
                        "Add money",
                        "Wallet top-ups are not connected to a payment provider.",
                      );
                    }}
                    className="mt-4 w-full rounded-lg bg-[#0b2f78] py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                  >
                    Add Money
                  </button>
                </div>
              )}
 
              {openPanel === "notifications" && (
                <div className="home-popover-enter ml-auto w-full max-w-xs rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-blue-700" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Notifications
                    </h2>
                  </div>

                  <p className="mt-4 rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
                    You're all caught up.
                  </p>
                </div>
              )}
 
              {openPanel === "settings" && (
                <div className="home-popover-enter ml-auto w-full max-w-xs rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Settings
                  </p>

                  {[
                    [
                      "Profile Settings",
                      "Manage your profile details and preferences.",
                    ],
                    [
                      "Account Settings",
                      "Account management is not connected yet.",
                    ],
                    [
                      "Security",
                      "Security settings are not connected yet.",
                    ],
                  ].map(([title, message]) => (
                    <button
                      type="button"
                      key={title}
                      onClick={() => {
                        setOpenPanel(null);
                        onAction(title, message);
                      }}
                      className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-800"
                    >
                      {title}
                    </button>
                  ))}

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onSignOut();
                    }}
                    className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
 
              {openPanel === "profile" && (
                <div className="home-popover-enter ml-auto w-full max-w-xs rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                      {userInitials}
                    </span>

                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {userName}
                      </p>
                      <p className="text-xs text-slate-500">Sample profile</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    KYC status: Not submitted
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onOpenProfile();
                    }}
                    className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View profile
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onSignOut();
                    }}
                    className="mt-2 w-full rounded-lg bg-[#0b2f78] py-2 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
 
      <button
        type="button"
        onClick={onCartOpen}
        aria-label={`Open cart, ${cartCount} items`}
        className="fixed bottom-5 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0b2f78] text-white shadow-xl transition hover:scale-105 sm:hidden"
      >
        <ShoppingCart className="h-5 w-5" />
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-900">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      </button>
    </>
  );
}
 
export default HomeHeader;
 

export default HomeHeader;
