
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Headset,
  Home,
  MapPin,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import HomeModal from "../home/HomeModal";
import CartDrawer, { type CartEntry } from "../home/CartDrawer";
import BrandLogo from "../BrandLogo";
import { formatRupees } from "../../data/homeProducts";

type ProfileHeaderProps = {
  userName: string;
  userInitials: string;
  activeSection: "profile" | "support";
  openTicketCount: number;
  cartEntries: CartEntry[];
  onCartQuantityChange: (productId: string, quantity: number) => void;
  onCartRemove: (productId: string) => void;
  onHome: () => void;
  onOpenReferral: () => void;
  onScroll: (section: string) => void;
  onSearch: (query: string) => void;
  onLogout: () => void;
  onPlaceholder: (title: string, message: string) => void;
};

const navigation = [
  { label: "E-Commerce", section: "ecommerce" },
  { label: "Referral Program", section: "referral" },
  { label: "My Services", section: "services" },
  { label: "Profile", section: "profile" },
  { label: "Support", section: "support" },
];

function ProfileHeader({
  userName,
  userInitials,
  activeSection,
  openTicketCount,
  cartEntries,
  onCartQuantityChange,
  onCartRemove,
  onHome,
  onOpenReferral,
  onScroll,
  onSearch,
  onLogout,
  onPlaceholder,
}: ProfileHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("New Delhi 110001");
  const [locationDraft, setLocationDraft] = useState(location);
  const [locationOpen, setLocationOpen] = useState(false);
  const [openPanel, setOpenPanel] = useState<
    "notifications" | "profile" | null
  >(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cartCount = cartEntries.reduce(
    (total, entry) => total + entry.quantity,
    0,
  );
  const cartTotal = cartEntries.reduce(
    (total, entry) => total + entry.product.price * entry.quantity,
    0,
  );

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setOpenPanel(null);
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPanel(null);
        setCartOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(query.trim());
  };

  const navigate = (section: string) => {
    setMobileMenuOpen(false);
    setOpenPanel(null);

    if (section === "ecommerce") {
      onHome();
      return;
    }

    if (section === "referral") {
      onOpenReferral();
      return;
    }

    if (section === "profile" || section === "support") {
      onScroll(
        section === "profile" ? "personal-information" : "support-desk",
      );
      return;
    }

    onPlaceholder(
      "My Services",
      "This destination is not connected yet. No referral or service request has been created.",
    );
  };

  const togglePanel = (panel: "notifications" | "profile") =>
    setOpenPanel((current) => (current === panel ? null : panel));

  const navLinks = (
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-6">
      {navigation.map((item) => {
        const active =
          (item.section === "profile" && activeSection === "profile") ||
          (item.section === "support" && activeSection === "support");
        return (
          <button
            type="button"
            key={item.section}
            onClick={() => navigate(item.section)}
            aria-current={active ? "page" : undefined}
            className={`group relative min-h-10 whitespace-nowrap px-2 text-left text-xs font-medium transition hover:text-[#102f78] md:min-h-8 md:text-[13px] ${
              active ? "text-[#102f78]" : "text-slate-600"
            }`}
          >
            {item.label}
            {item.section === "support" && (
              <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-200 px-1 text-[9px] font-bold text-slate-700">
                {openTicketCount}
              </span>
            )}
            <span
              className={`absolute bottom-0 left-2 right-2 h-0.5 origin-left rounded-full transition-transform duration-200 ${
                active
                  ? "scale-x-100 bg-amber-500"
                  : "scale-x-0 bg-[#153579] group-hover:scale-x-100"
              }`}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 border-b border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-[1360px] px-3 sm:px-5 lg:px-7">
          <div className="flex min-h-[50px] flex-wrap items-center gap-2 py-1.5 md:flex-nowrap md:py-2">
            <button
              type="button"
              onClick={onHome}
              aria-label="Bharat Commerce & Pay home"
              className="flex shrink-0 items-center rounded-md"
            >
              <BrandLogo compact />
            </button>

            <form
              role="search"
              onSubmit={submitSearch}
              className="order-3 flex min-w-0 w-full items-center rounded-md border border-slate-300 bg-slate-50 p-0.5 md:order-none md:ml-2 md:flex-1"
            >
              <Search className="mx-1.5 h-4 w-4 shrink-0 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search products and services"
                placeholder="Search products, doorstep services, brands, or..."
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[11px] outline-none placeholder:text-slate-500 sm:text-xs"
              />
              <button
                type="submit"
                className="shrink-0 rounded bg-[#102f78] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#173d91] sm:text-xs"
              >
                Search
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setLocationDraft(location);
                setLocationOpen(true);
              }}
              className="hidden min-h-10 shrink-0 items-center gap-1.5 rounded-md border border-slate-200 px-2 text-left text-[10px] text-slate-600 hover:bg-slate-50 md:ml-2 md:flex"
              aria-label={`Delivery location: ${location}. Change`}
            >
              <MapPin className="h-4 w-4 text-amber-600" />
              <span>
                <span className="block text-[9px] text-slate-500">
                  Deliver to
                </span>
                <span className="block max-w-32 truncate font-semibold text-slate-800">
                  {location}
                </span>
              </span>
              <ChevronDown className="h-3 w-3" />
            </button>

            <div className="ml-auto flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Notifications, 0 unread"
                aria-expanded={openPanel === "notifications"}
                onClick={() => togglePanel("notifications")}
                className="relative flex h-9 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500" />
              </button>
              <button
                type="button"
                aria-label={`Shopping cart, ${cartCount} items, ${formatRupees(cartTotal)}`}
                aria-expanded={cartOpen}
                onClick={() => {
                  setOpenPanel(null);
                  setCartOpen(true);
                }}
                className="flex min-h-10 shrink-0 items-center gap-1 rounded-md border border-slate-200 px-2 text-slate-700 hover:bg-slate-50"
              >
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                  <ShoppingCart className="h-4 w-4 text-[#082f83]" />
                  <span className="absolute -right-1 -top-1 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#ff9f0a] px-0.5 text-[8px] font-bold text-slate-900">
                    {cartCount}
                  </span>
                </span>
                <span className="hidden flex-col items-start text-[9px] leading-3 sm:flex">
                  <span>Cart</span>
                  <span className="whitespace-nowrap font-bold text-slate-900">
                    {formatRupees(cartTotal)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label="User menu"
                aria-expanded={openPanel === "profile"}
                onClick={() => togglePanel("profile")}
                className="flex min-h-9 items-center gap-1.5 rounded-md px-1.5 text-left hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#153579] text-[10px] font-bold text-white">
                  {userInitials}
                </span>
                <span className="hidden text-[10px] leading-tight sm:block">
                  <span className="block text-slate-500">Welcome</span>
                  <span className="block max-w-36 truncate font-semibold text-slate-800">
                    Namaste, {userName}
                  </span>
                </span>
                <ChevronDown className="hidden h-3 w-3 text-slate-500 sm:block" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 py-1 md:hidden">
            <button
              type="button"
              onClick={() => {
                setLocationDraft(location);
                setLocationOpen(true);
              }}
              className="flex min-h-9 min-w-0 items-center gap-1.5 text-left text-[10px] text-slate-600"
            >
              <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="truncate">Deliver to {location}</span>
              <span className="shrink-0 font-semibold text-blue-800">
                Change
              </span>
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="hidden min-h-9 items-center justify-between border-t border-slate-100 lg:flex">
            <nav aria-label="Main navigation">{navLinks}</nav>
            <div className="flex shrink-0 items-center gap-2 text-[10px]">
              <span className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" />
                100% Verified Desk
              </span>
              <span className="text-slate-300">|</span>
              <a
                href="tel:18002008899"
                className="inline-flex items-center gap-1 whitespace-nowrap text-slate-600 hover:text-blue-800"
              >
                <Headset className="h-3 w-3" />
                Toll Free: 1800-200-8899
              </a>
            </div>
          </div>

          <div className="hidden min-h-9 items-center justify-end border-t border-slate-100 md:flex lg:hidden">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-9 items-center gap-2 rounded-md px-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
              Menu
            </button>
          </div>

          {mobileMenuOpen && (
            <nav
              aria-label="Main navigation"
              className="border-t border-slate-100 py-2 lg:hidden"
            >
              {navLinks}
              <div className="mt-2 border-t border-slate-100 px-2 pt-2 text-[10px] text-slate-600">
                <p className="font-semibold text-emerald-800">
                  100% Verified Desk
                </p>
                <a href="tel:18002008899" className="mt-1 inline-block">
                  Toll Free: 1800-200-8899
                </a>
              </div>
            </nav>
          )}

          <div className="flex min-h-7 items-center gap-1 border-t border-slate-100 text-[9px] text-slate-500">
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center gap-1 hover:text-blue-800"
            >
              <Home className="h-3 w-3" />
              Home
            </button>
            <ChevronRight className="h-3 w-3" />
            <span>My Account</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-semibold text-[#102f78]">
              Profile &amp; Support Center
            </span>
          </div>

          {openPanel && (
            <div className="absolute left-3 right-3 top-full z-[70] mx-auto max-w-[1360px] sm:left-5 lg:left-7">
              {openPanel === "notifications" && (
                <div className="ml-auto max-w-xs rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
                  <h2 className="text-sm font-bold text-slate-900">
                    Notifications
                  </h2>
                  <p className="mt-2 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
                    No live notifications are available in this demo.
                  </p>
                </div>
              )}
              {openPanel === "profile" && (
                <div className="ml-auto max-w-xs rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#153579] text-xs font-bold text-white">
                      {userInitials}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {userName}
                      </p>
                      <p className="text-[10px] text-amber-700">
                        Verification pending
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onScroll("personal-information");
                    }}
                    className="mt-3 w-full rounded-md border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Profile Management
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      onLogout();
                    }}
                    className="mt-1 w-full rounded-md px-3 py-2 text-left text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Return to Sign In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {cartOpen && (
        <CartDrawer
          entries={cartEntries}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={onCartQuantityChange}
          onRemove={onCartRemove}
          onContinueShopping={onHome}
        />
      )}

      {locationOpen && (
        <HomeModal
          title="Change delivery location"
          onClose={() => setLocationOpen(false)}
        >
          <form
            className="space-y-3 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!locationDraft.trim()) return;
              setLocation(locationDraft.trim());
              setLocationOpen(false);
            }}
          >
            <label
              htmlFor="profile-location"
              className="block text-xs font-semibold text-slate-700"
            >
              City and PIN code
            </label>
            <input
              id="profile-location"
              value={locationDraft}
              onChange={(event) => setLocationDraft(event.target.value)}
              required
              maxLength={70}
              className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-700"
              placeholder="City and 6-digit PIN code"
            />
            <p className="text-[10px] text-slate-500">
              Location is saved only for this page session. Delivery coverage is
              not checked against a live provider.
            </p>
            <button
              type="submit"
              className="w-full rounded-md bg-[#102f78] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#173d91]"
            >
              Apply location
            </button>
          </form>
        </HomeModal>
      )}
    </>
  );
}

export default ProfileHeader;
