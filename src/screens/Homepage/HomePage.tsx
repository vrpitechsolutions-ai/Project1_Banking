import { useEffect, useState } from "react";
import Header, { DesktopProfileColumn } from "./header";
import Navigation from "./navigation";
import type { NavTabId } from "./navigation";
import BreadcrumbBar from "./BreadcrumbBar";
import AccountSummary from "./AccountSummary";
import FintechServices from "./FintechServices";

interface HomePageProps {
  userName: string;
  userInitials: string;
  onSignOut: () => void;
}

export default function HomePage({
  userName,
  userInitials,
  onSignOut,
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
    setWalletAmount((prev) => Math.round((prev + amount) * 100) / 100);
    setToast(`Added ₹${amount.toLocaleString("en-IN")} to Bharat Pay Wallet`);
  }

  function handleDebitWallet(amount: number, reason: string) {
    setWalletAmount((prev) =>
      Math.max(0, Math.round((prev - amount) * 100) / 100)
    );
    setToast(reason);
  }

  function handleTabChange(tabId: NavTabId) {
    setActiveTab(tabId);
    if (tabId === "financial-services") {
      window.setTimeout(() => {
        document
          .getElementById("fintech-services")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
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
    <div className="flex min-h-screen min-h-[100dvh] w-full flex-col bg-white text-[#0F172A]">
      {/* TASK 1: HEADER, NAVIGATION & STATUS STRIP + RIGHT-SIDE VERIFIED KYC SECTION */}
      <div className="w-full lg:flex lg:items-stretch">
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
            onLocationChange={(loc) => setToast(`Delivery updated to ${loc}`)}
          />

          <BreadcrumbBar
            activeTab={activeTab}
            onHomeClick={() => setActiveTab("home")}
          />
        </div>

        <DesktopProfileColumn
          userName={userName}
          userInitials={userInitials}
          onProfileAction={(label) => setToast(`${label} selected (UI preview)`)}
          onSignOut={onSignOut}
        />
      </div>

      {/* TASK 2: ACCOUNT SUMMARY & INSTANT FINTECH SERVICES
          Symmetric side margins matching the Figma slide */}
      <main className="mx-auto w-full flex-1 px-4 py-5 sm:px-6 md:px-10 lg:w-[88%] lg:px-0 lg:py-6 xl:w-[85%] xl:max-w-[1180px]">
        <div className="w-full space-y-6">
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
        </div>
      </main>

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
