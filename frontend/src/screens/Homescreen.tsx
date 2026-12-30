import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Coins,
  CreditCard,
  Gift,
  Landmark,
  LockKeyhole,
  QrCode,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Truck,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import CartDrawer, { type CartEntry } from "../components/home/CartDrawer";
import HomeHeader from "../components/home/HomeHeader";
import HomeModal from "../components/home/HomeModal";
import ProductCard from "../components/home/ProductCard";
import ProductDetailsModal from "../components/home/ProductDetailsModal";
import { homeProducts, type HomeProduct } from "../data/homeProducts";
import "../home.css";

type HomescreenProps = {
  userName: string;
  userInitials: string;
  initialSection?: string;
  onSignOut: () => void;
  onOpenProfile: () => void;
  onOpenPayments?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  cartEntries: CartEntry[];
  setCartEntries: Dispatch<SetStateAction<CartEntry[]>>;
};

type ServiceCard = {
  title: string;
  description: string;
  icon: LucideIcon;
  action: string;
};

const services: ServiceCard[] = [
  {
    title: "Send Money (UPI)",
    description: "Send money to contacts and merchants.",
    icon: Smartphone,
    action: "UPI transfers are not connected to a payment provider.",
  },
  {
    title: "Scan Any QR",
    description: "Scan a merchant QR code to get started.",
    icon: QrCode,
    action: "Open the QR scanner to check camera integration status.",
  },
  {
    title: "Utility Bills",
    description: "Electricity, gas, mobile and more.",
    icon: Zap,
    action: "Bill payment providers are not connected yet.",
  },
  {
    title: "Instant Loans",
    description: "Explore options from participating lenders.",
    icon: Banknote,
    action: "Loan applications and eligibility checks are not connected.",
  },
  {
    title: "Fixed Deposit",
    description: "Explore terms offered by participating banks.",
    icon: Landmark,
    action: "Bank deposit products are not connected yet.",
  },
  {
    title: "Insurance",
    description: "Discover protection options for the things that matter.",
    icon: ShieldCheck,
    action: "Insurance policies and quotations are not connected.",
  },
  {
    title: "Mutual Funds",
    description: "Explore investment education and product information.",
    icon: CircleDollarSign,
    action: "Investment accounts and transactions are not connected.",
  },
];

const accountCards = [
  {
    title: "Bharat Pay Wallet",
    value: "₹12,450.00",
    note: "Demo balance · KYC pending",
    action: "Add",
    icon: Wallet,
    tone: "blue",
    message: "Wallet top-ups are not connected to a payment provider.",
  },
  {
    title: "RuPay UPI AutoPay",
    value: "3 Mandates",
    note: "Sample schedule · no live mandates",
    action: "Manage",
    icon: CreditCard,
    tone: "green",
    message: "UPI AutoPay mandates are not connected to a bank account.",
  },
  {
    title: "Pre-Approved Credit",
    value: "₹1,50,000*",
    note: "Illustrative limit · no offer",
    action: "Activate",
    icon: BriefcaseBusiness,
    tone: "amber",
    message: "Credit eligibility requires a participating lender integration.",
  },
  {
    title: "Bharat Gold Vault (24K)",
    value: "2.4500 g*",
    note: "Sample holding · live price pending",
    action: "Buy / Sell",
    icon: Coins,
    tone: "purple",
    message: "Gold purchases and sales are not connected to a provider.",
  },
];

const wealthCards = [
  {
    title: "Personal Cash Loan",
    description: "Lender terms and eligibility vary. No live offers are available.",
    action: "View loan information",
    icon: Banknote,
    message: "Lender offers and applications are not connected in this demo.",
  },
  {
    title: "Bank Fixed Deposits",
    description: "Compare tenure and rates directly with participating banks.",
    action: "View deposit information",
    icon: Landmark,
    message: "Bank rates and deposit booking are not connected.",
  },
  {
    title: "Start Gold SIP",
    description: "Choose an illustrative monthly amount to learn more.",
    action: "Gold SIP information",
    icon: Coins,
    message: "Gold SIP orders and investment services are not connected.",
  },
];

const trustCards = [
  {
    title: "RBI Authorized PPI",
    description: "Provider authorization to be verified",
    icon: BadgeCheck,
  },
  {
    title: "256-Bit Bank Grade SSL",
    description: "Deployment security configuration dependent",
    icon: LockKeyhole,
  },
  {
    title: "RuPay & NPCI Partner",
    description: "No network affiliation is asserted",
    icon: CreditCard,
  },
  {
    title: "Pan-India E-Kart",
    description: "Coverage varies by seller and address",
    icon: Truck,
  },
  {
    title: "Zero Fraud Liability",
    description: "Provider terms determine liability",
    icon: Shield,
  },
];

const accountToneClasses: Record<string, string> = {
  blue: "bg-blue-50 text-blue-800",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-violet-50 text-violet-700",
};

function Homescreen({
  userName,
  userInitials,
  initialSection,
  onSignOut,
  onOpenProfile,
  onOpenPayments,
  onOpenGiftVouchers,
  onOpenBillsUpi,
  onOpenBankAccounts,
  cartEntries,
  setCartEntries,
}: HomescreenProps) {
  const [category, setCategory] = useState("All categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<HomeProduct | null>(
    null,
  );
  const [qrOpen, setQrOpen] = useState(false);
  const [actionInfo, setActionInfo] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!initialSection) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(initialSection)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialSection]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.toLocaleLowerCase();
    return homeProducts.filter((product) => {
      const matchesCategory =
        category === "All categories" || product.category === category;
      const searchableText =
        `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase();
      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [category, searchQuery]);

  const cartCount = cartEntries.reduce(
    (total, entry) => total + entry.quantity,
    0,
  );

  const addToCart = (product: HomeProduct, quantity = 1) => {
    setCartEntries((current) => {
      const existing = current.find((entry) => entry.product.id === product.id);
      if (existing) {
        return current.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry,
        );
      }
      return [...current, { product, quantity }];
    });
    setToast("Product added to cart");
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      setCartEntries((current) =>
        current.filter((entry) => entry.product.id !== productId),
      );
      return;
    }
    setCartEntries((current) =>
      current.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry,
      ),
    );
  };

  const removeFromCart = (productId: string) => {
    setCartEntries((current) =>
      current.filter((entry) => entry.product.id !== productId),
    );
  };

  const showActionInfo = (title: string, message: string) =>
    setActionInfo({ title, message });

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleServiceClick = (service: ServiceCard) => {
    if (service.title === "Scan Any QR") {
      setQrOpen(true);
      return;
    }
    showActionInfo(service.title, service.action);
  };

  return (
    <div className="min-h-screen bg-[#f5f8fd] text-slate-800">
      <HomeHeader
        userName={userName}
        userInitials={userInitials}
        category={category}
        cartCount={cartCount}
        onCategoryChange={setCategory}
        onSearch={setSearchQuery}
        onCartOpen={() => setCartOpen(true)}
        onOpenQr={() => setQrOpen(true)}
        onAction={showActionInfo}
        onSignOut={onSignOut}
        onOpenProfile={onOpenProfile}
        onOpenPayments={onOpenPayments}
        onOpenGiftVouchers={onOpenGiftVouchers}
        onOpenBillsUpi={onOpenBillsUpi}
        onOpenBankAccounts={onOpenBankAccounts}
      />

      <main className="mx-auto max-w-[1140px] px-3 pb-10 pt-3 sm:px-5 lg:px-6">
        <section
          id="home"
          aria-label="Account overview"
          className="mb-4 scroll-mt-36 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm sm:px-4"
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
            <h1 className="text-sm font-extrabold text-slate-900">
              Account Summary
            </h1>
            <span className="text-[8px] font-medium text-amber-700">
              *Illustrative demo values only · no linked financial accounts
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4">
            {accountCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className={`flex min-w-0 items-center gap-2 px-2 py-2 sm:px-3 ${
                    index % 2 === 0 ? "sm:border-r" : ""
                  } ${
                    index < 2 ? "sm:border-b lg:border-b-0" : ""
                  } ${
                    index < accountCards.length - 1 ? "lg:border-r" : ""
                  } border-slate-200`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      accountToneClasses[card.tone]
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-xs font-bold text-slate-700">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900">
                      {card.value}
                    </p>
                    <p className="truncate text-[8px] text-slate-500">
                      {card.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showActionInfo(card.title, card.message)}
                    className="shrink-0 rounded-md border border-blue-100 bg-white px-2 py-1.5 text-[8px] font-bold text-blue-800 transition hover:bg-blue-50"
                  >
                    {card.action}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section id="fintech" className="mb-4 scroll-mt-36">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
                Everyday, made easier
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                Instant Fintech Services &amp; UPI
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                showActionInfo(
                  "Fintech services",
                  "Third-party financial services require secure provider integrations.",
                )
              }
              className="hidden items-center gap-1 text-xs font-bold text-blue-800 hover:underline sm:inline-flex"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div
            id="instant-services"
            className="grid scroll-mt-36 grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7"
          >
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <button
                  type="button"
                  key={service.title}
                  onClick={() => handleServiceClick(service)}
                  className="group rounded-lg border border-slate-200 bg-white p-2.5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-3"
                >
                  <span
                    className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${
                      index % 2 === 0
                        ? "bg-blue-50 text-blue-800"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="block text-xs font-bold text-slate-900 sm:text-xs">
                    {service.title}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                    {service.description}
                  </span>
                  <ChevronRight className="ml-auto mt-2 h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-700" />
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="ecommerce"
          className="home-promo relative mb-5 scroll-mt-36 overflow-hidden rounded-lg bg-gradient-to-r from-[#062763] to-[#0b3d91] text-white shadow-md"
        >
          <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[38px] border-white/5" />
          <div className="pointer-events-none absolute bottom-[-110px] left-[36%] h-64 w-64 rounded-full bg-blue-400/10 blur-2xl" />
          <div className="relative grid items-center gap-5 p-4 sm:p-5 lg:grid-cols-[1.4fr_0.8fr] lg:px-7 lg:py-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-400 px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide text-slate-950">
                <Sparkles className="h-3 w-3" /> MEGA FESTIVE DHAMAKA
              </span>
              <span className="ml-2 text-[8px] font-semibold text-blue-100">
                Sample campaign · dates pending
              </span>
              <h2 className="mt-2 max-w-2xl text-lg font-black leading-tight sm:text-2xl">
                Double Dhamaka: Mega E-Commerce Deals{" "}
                <span className="text-amber-300">
                  + Instant RuPay Cashbacks*
                </span>
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-blue-100 sm:text-xs">
                Discover featured electronics and home essentials. Discounts,
                cashback and availability depend on participating sellers and
                providers.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => scrollTo("buy-products")}
                  className="rounded-md bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:bg-amber-300 sm:text-xs"
                >
                  Shop Deals of the Day
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo("financial-services")}
                  className="rounded-md border border-white/30 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20 sm:text-xs"
                >
                  Explore Financial Offers
                </button>
              </div>
              <p className="mt-2 text-[8px] text-blue-200">
                Campaign dates and promotional details are illustrative only.
              </p>
            </div>

            <div className="mx-auto flex w-full max-w-sm items-center gap-3 rounded-lg border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/10">
                <img
                  src="/products/smart-led-tv.svg"
                  alt="Smart television display"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <span className="rounded-sm bg-amber-400 px-1.5 py-0.5 text-[7px] font-extrabold uppercase text-slate-900">
                  55&quot; EXCLUSIVE COMBO
                </span>
                <h3 className="mt-1.5 text-sm font-extrabold">
                  Smart LED TV
                </h3>
                <p className="mt-1 text-xs font-bold text-amber-300">
                  ₹29,999 <span className="font-normal text-blue-100">sample price</span>
                </p>
                <p className="text-[8px] leading-relaxed text-blue-100">
                  EMI examples subject to lender eligibility.
                </p>
                <button
                  type="button"
                  onClick={() => scrollTo("buy-products")}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-200 hover:text-white"
                >
                  View deals <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(260px,0.92fr)]">
          <section id="buy-products" className="min-w-0 scroll-mt-36">
            <span id="e-kart" className="block scroll-mt-36" />
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  E-Kart &amp; Top Product Deals
                </h2>
                <p className="mt-0.5 text-[8px] text-slate-500">
                  Demo listings · pricing and availability may vary
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="sr-only">Product category</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
                >
                  <option>All categories</option>
                  <option>Audio &amp; Electronics</option>
                  <option>Mobiles &amp; Tablets</option>
                  <option>Home &amp; Kitchen</option>
                  <option>Kitchen &amp; Dining</option>
                </select>
              </label>
            </div>
            {searchQuery && (
              <div className="mb-3 flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-900">
                <span>
                  {filteredProducts.length} result
                  {filteredProducts.length === 1 ? "" : "s"} for{" "}
                  <strong>&ldquo;{searchQuery}&rdquo;</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="font-bold hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}
            {filteredProducts.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpen={setSelectedProduct}
                    onAddToCart={addToCart}
                    onBuyNow={(item) => {
                      addToCart(item);
                      setCartOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <PackageSearchIcon />
                <h3 className="mt-3 font-bold text-slate-800">
                  No matching products
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search or choose a different category.
                </p>
              </div>
            )}
          </section>

          <aside id="financial-services" className="scroll-mt-36">
            <div className="mb-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Fintech &amp; Wealth Hub
              </h2>
              <p className="mt-0.5 text-[8px] text-slate-500">
                Offers and terms depend on provider integration.
              </p>
            </div>
            <div id="wealth-hub" className="space-y-2 scroll-mt-36">
              {wealthCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="flex items-start gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-800">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {card.description}
                        </p>
                      </div>
                    </div>
                    {card.title === "Start Gold SIP" && (
                      <div className="mt-2 flex gap-1.5">
                        {["₹500", "₹1,000", "₹2,000"].map((amount) => (
                          <button
                            key={amount}
                            type="button"
                            onClick={() =>
                              showActionInfo(
                                `Gold SIP · ${amount}/month`,
                                "This is an illustrative amount only. Gold SIP setup and investment services are not connected.",
                              )
                            }
                            className="flex-1 rounded-md border border-blue-100 bg-blue-50/60 px-1.5 py-1 text-[8px] font-bold text-blue-800 transition hover:bg-blue-100"
                          >
                            {amount}
                          </button>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => showActionInfo(card.title, card.message)}
                      className="mt-2 w-full rounded-md bg-[#0b2f78] px-2 py-1.5 text-xs font-bold text-white transition hover:bg-blue-800"
                    >
                      {card.action}
                    </button>
                  </article>
                );
              })}
            </div>
          </aside>
        </div>

        <section
          id="gift-cards"
          className="my-7 flex scroll-mt-36 flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Gift className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                A thoughtful gift, delivered digitally
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Gift card catalogue coming soon. This demo does not sell or
                redeem gift cards.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              showActionInfo(
                "Gift cards",
                "Gift card issuance and redemption are not integrated yet.",
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-blue-800 hover:bg-blue-50"
          >
            Explore gift cards <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        <section
          id="repair-service"
          className="my-5 scroll-mt-36 overflow-hidden rounded-lg border border-blue-100 bg-white shadow-sm"
        >
          <div className="grid items-center gap-3 p-3 sm:p-4 md:grid-cols-[1fr_auto]">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                <Wrench className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Doorstep Appliances Repair &amp; Service
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-xs">
                  Get information about appliance repairs and maintenance.
                  Service partners and appointment booking are not connected.
                </p>
                <p className="mt-1 text-[8px] font-semibold text-amber-700">
                  Provider integration pending · no appointment has been booked
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                showActionInfo(
                  "Book a repair service",
                  "Service partner and appointment booking integrations are not connected yet.",
                )
              }
              className="rounded-md bg-[#0b2f78] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-800 sm:text-xs"
            >
              Book Service Now
            </button>
          </div>
        </section>

      </main>

      <HomeTrustSection />

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          entries={cartEntries}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={updateCartQuantity}
          onRemove={removeFromCart}
          onContinueShopping={() => {
            setCartOpen(false);
            scrollTo("buy-products");
          }}
        />
      )}

      {qrOpen && (
        <HomeModal title="Scan a QR code" onClose={() => setQrOpen(false)}>
          <div className="p-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-800">
              <QrCode className="h-8 w-8" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Camera scanner integration pending
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
              This demo does not access your camera or process QR codes. Camera
              permissions and a secure QR-scanning service must be integrated
              before scanning is available.
            </p>
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="mt-5 rounded-lg bg-[#0b2f78] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
            >
              Close
            </button>
          </div>
        </HomeModal>
      )}

      {actionInfo && (
        <HomeModal title={actionInfo.title} onClose={() => setActionInfo(null)}>
          <div className="p-6">
            <div className="flex gap-3 rounded-xl bg-blue-50 p-4 text-blue-900">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="text-sm leading-relaxed">{actionInfo.message}</p>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              No payment, financial transaction, approval, or account change
              has been made.
            </p>
            <button
              type="button"
              onClick={() => setActionInfo(null)}
              className="mt-5 w-full rounded-lg bg-[#0b2f78] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
            >
              Got it
            </button>
          </div>
        </HomeModal>
      )}

      {toast && (
        <div
          role="status"
          className="home-toast-enter fixed bottom-5 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

function PackageSearchIcon() {
  return (
    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
      <ShoppingBag className="h-6 w-6" />
    </span>
  );
}

function HomeTrustSection() {
  return (
    <section
      id="security"
      aria-label="Security and trust information"
      className="mx-auto mb-6 grid w-full max-w-none grid-cols-2 gap-2 rounded-lg border border-[#d8dced] bg-white px-2 py-3 sm:mb-8 sm:grid-cols-3 sm:gap-3 sm:px-4 sm:py-5 lg:grid-cols-5 lg:gap-2"
    >
      {trustCards.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.title}
            className="flex min-w-0 flex-col items-center px-1 py-1 text-center sm:px-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0f3ff] text-[#0b2f78]">
              <Icon className="h-4 w-4" />
            </span>
            <h2 className="mt-2 text-xs font-bold leading-tight text-slate-900 sm:text-xs">
              {item.title}
            </h2>
            <p className="mt-1 max-w-[180px] text-xs leading-snug text-slate-500 sm:text-xs">
              {item.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}

export default Homescreen;