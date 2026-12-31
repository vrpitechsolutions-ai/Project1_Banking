
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  LockKeyhole,
  CreditCard,
  Truck,
  ShieldAlert,
} from "lucide-react";
import Header, { DesktopProfileColumn } from "./header";
import Navigation from "./navigation";
import type { NavTabId } from "./navigationData";
import BreadcrumbBar from "./BreadcrumbBar";
import AccountSummary from "./AccountSummary";
import FintechServices from "./FintechServices";
import Promobanner from "../../components/Promobanner";
import Productsection from "../../components/Productsection";
import Wealthhub from "../../components/Wealthhub";

interface HomePageProps {
  userName: string;
  userInitials: string;
  onSignOut: () => void;
  onOpenReferral: () => void;
}

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "RBI Authorized PPI",
    description: "License #PPI-1029/2022",
  },
  {
    icon: LockKeyhole,
    title: "256-Bit Bank Grade SSL",
    description: "PCI-DSS Level 1 Certified",
  },
  {
    icon: CreditCard,
    title: "RuPay & NPCI Partner",
    description: "100% Secure UPI Infrastructure",
  },
  {
    icon: Truck,
    title: "Pan-India E-Kart",
    description: "19,000+ Pincodes Serviced",
  },
  {
    icon: ShieldAlert,
    title: "Zero Fraud Liability",
    description: "Instant Money Protection Guarantee",
  },
];

export default function HomePage({
  userName,
  userInitials,
  onSignOut,
  onOpenReferral,
}: HomePageProps) {
  const [activeTab, setActiveTab] = useState<NavTabId>("home");
  const [walletAmount, setWalletAmount] = useState(12450);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return undefined;

    const timerId = window.setTimeout(() => setToast(""), 3000);

    return () => window.clearTimeout(timerId);
  }, [toast]);

  function handleAddMoney(amount: number) {
    setWalletAmount((prev) =>
      Math.round((prev + amount) * 100) / 100
    );

    setToast(
      `Added ₹${amount.toLocaleString("en-IN")} to Bharat Pay Wallet`
    );
  }

  function handleDebitWallet(amount: number, reason: string) {
    setWalletAmount((prev) =>
      Math.max(0, Math.round((prev - amount) * 100) / 100)
    );

    setToast(reason);
  }

  function handleTabChange(tabId: NavTabId) {
    // Referral Dashboard navigation
    if (tabId === "referral") {
      setActiveTab("referral");
      onOpenReferral();
      return;
    }

    setActiveTab(tabId);

    // Existing Financial Services navigation
    if (tabId === "financial-services") {
      window.setTimeout(() => {
        document
          .getElementById("fintech-services")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 60);
    }
  }

  function handleSearch(query: string, category: string) {
    if (!query) {
      setToast(`Showing ${category}`);
      return;
    }

    setToast(`Searching "${query}" in ${category}`);
  }

  function handleServiceSelect(tabId: NavTabId, label: string) {
    handleTabChange(tabId);
    setToast(`Switched to ${label}`);
  }

  return (
    <div
      id="top"
      className="flex min-h-screen min-h-[100dvh] w-full flex-col bg-[#F5F7FB] text-[#0F172A]"
    >
      {/* HEADER, NAVIGATION & STATUS STRIP */}

      <div className="w-full bg-white lg:flex lg:items-stretch">
        <div className="min-w-0 lg:flex-1">
          <Header
            walletBalance={walletAmount}
            onAddMoney={handleAddMoney}
            userName={userName}
            userInitials={userInitials}
            onLogoClick={() => setActiveTab("home")}
            onServiceSelect={handleServiceSelect}
            onSearch={handleSearch}
            onProfileAction={(label) =>
              setToast(`${label} selected (UI preview)`)
            }
            onSignOut={onSignOut}
          />

          <Navigation
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onLocationChange={(loc) =>
              setToast(`Delivery updated to ${loc}`)
            }
          />

          <BreadcrumbBar
            activeTab={activeTab}
            onHomeClick={() => setActiveTab("home")}
          />
        </div>

        <DesktopProfileColumn
          userName={userName}
          userInitials={userInitials}
          onProfileAction={(label) =>
            setToast(`${label} selected (UI preview)`)
          }
          onSignOut={onSignOut}
        />
      </div>

      {/* HOMEPAGE CONTENT */}

      <main className="mx-auto w-full flex-1 px-4 py-5 sm:px-6 md:px-10 lg:w-[88%] lg:px-0 lg:py-6 xl:w-[85%] xl:max-w-[1180px]">
        <div className="w-full space-y-6">

          {/* ACCOUNT SUMMARY & FINTECH SERVICES */}

          <AccountSummary
            walletBalance={walletAmount}
            onAddMoney={handleAddMoney}
            onDebitWallet={handleDebitWallet}
            onNotify={setToast}
          />

          <FintechServices
            walletBalance={walletAmount}
            onDebitWallet={handleDebitWallet}
            onNotify={setToast}
          />

          {/* PROMO BANNER */}

          <Promobanner onNotify={setToast} />

          {/* E-KART DEALS + WEALTH HUB */}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-8">
              <Productsection onNotify={setToast} />
            </div>

            <div className="min-w-0 lg:col-span-4">
              <Wealthhub onNotify={setToast} />
            </div>
          </div>

          {/* TRUST BADGES STRIP */}

          <section
            aria-label="Security and compliance highlights"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-5 shadow-xs sm:px-6"
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
              {TRUST_ITEMS.map((item, idx) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className={`flex flex-col items-center text-center ${
                      idx === TRUST_ITEMS.length - 1
                        ? "col-span-2 sm:col-span-1"
                        : ""
                    }`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF4FF] text-[#0B2562]">
                      <Icon className="h-4 w-4" />
                    </div>

                    <h3 className="mt-2.5 text-[11px] font-bold text-[#0F172A]">
                      {item.title}
                    </h3>

                    <p className="mt-0.5 text-[10px] text-[#64748B]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* TOAST MESSAGE */}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-50 rounded-lg border border-[#0B2562]/20 bg-[#0B2562] px-4 py-2.5 text-center text-xs font-medium text-white shadow-lg sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-w-sm sm:text-left"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
