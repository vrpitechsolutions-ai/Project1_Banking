import { useState } from "react";
 
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Footerhomepage from "./components/Footerhomepage";
 
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import ReferralDashboard from "./screens/ReferralDashboard";
import BankAndUPI from "./screens/BillsAndUPI";
 
import GiftVouchersScreen from "./screens/GiftVouchers/GiftVouchersScreen";
import HomeScreen from "./screens/Homescreen";
import ManageBankAccounts from "./components/Bank_Accounts/ManageBankAccounts";
import PaymentsAndTransfersScreen from "./screens/PaymentsAndTransfersScreen";
import ProfileScreen from "./screens/ProfileScreen";
import HelpDeskScreen from "./screens/HelpDeskScreen";
 
import type { CartEntry } from "./components/home/CartDrawer";
 
import { EkartLogisticsScreen } from "./screens/EkartLogisticsScreen";
import HelpDeskScreen from "./screens/HelpDeskScreen";

import type { CartEntry } from "./components/home/CartDrawer";

type AppScreen =
  | "home"
  | "profile"
  | "payments"
  | "gift-vouchers"
  | "bills-upi"
  | "bank-accounts"
  | "referral";
  | "referral"
  | "help-desk";

function formatDisplayName(input?: string): string {
  const value = input?.trim();
 
  if (!value || /^\+?\d[\d\s-]{7,}$/.test(value)) {
    return "Customer";
  }
 
  const rawName = value.includes("@") ? value.split("@")[0] : value;
  const cleaned = rawName.replace(/[._-]+/g, " ").trim();
 
  if (!cleaned) return "Customer";
 
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}
 
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
 
  if (parts.length === 0) return "RS";
 
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
 
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
 
function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDemoPreview, setIsDemoPreview] = useState(false);
  const [userName, setUserName] = useState("Customer");
 
  const [isHomepageReferralOpen, setIsHomepageReferralOpen] = useState(false);

  const [activeScreen, setActiveScreen] = useState<
    | "home"
    | "profile"
    | "payments"
    | "gift-vouchers"
    | "bills-upi"
    | "bank-accounts"
    | "help-desk"
  >("home");
 
    | "ekart"
  >("home");
  const [activeScreen, setActiveScreen] = useState<AppScreen>("home");
  const [activeScreen, setActiveScreen] = useState<AppScreen | "ekart">("home");

  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);
 
  const currentPage = new URLSearchParams(window.location.search).get("page");
 
  const isReferralPreview = currentPage === "referral";
  const isGiftVouchersPreview = currentPage === "gift-vouchers";
  const isBankUPIPreview = currentPage === "bank-upi";
  const isEkartPreview = currentPage === "ekart";
  const isHomePagePreview = currentPage === "home";
  const isBankUPIPreview = currentPage === "bank-upi";

  const isBankUPIPreview = currentPage === "bank-upi";
  const isEkartPreview = currentPage === "ekart";
  const isHomePagePreview = currentPage === "home";

  const isHelpDeskPreview = currentPage === "help-desk";
 
  function handleLoginSuccess(identifier?: string) {
    setIsDemoPreview(false);
    setUserName(formatDisplayName(identifier));
    setIsLoggedIn(true);
    setActiveScreen("home");
  }
 
  function handleOpenDemoPreview() {
    setIsDemoPreview(true);
    setActiveScreen("home");
  }
 

  function handleCartQuantityChange(productId: string, quantity: number) {
    setCartEntries((current) =>
      quantity < 1
        ? current.filter((entry) => entry.product.id !== productId)
        : current.map((entry) =>
            entry.product.id === productId ? { ...entry, quantity } : entry,
          ),
    );
  }
 
  function handleCartRemove(productId: string) {
    setCartEntries((current) =>
      current.filter((entry) => entry.product.id !== productId),
    );
  }
 
  function handleSignOut() {
    setIsLoggedIn(false);
    setIsDemoPreview(false);
    setAuthMode("signin");
    setUserName("Customer");
    setActiveScreen("home");
    setIsHomepageReferralOpen(false);
  }
 
  // Bank and UPI standalone preview
  if (isBankUPIPreview) {
    return <BankAndUPI />;
  }
 

  // Navigation callbacks
  const navigateToHome = () => {
    setActiveScreen("home");
    setIsHomepageReferralOpen(false);
  };

  const navigateToProfile = () => {
    setActiveScreen("profile");
  };

  // My Services navigates to Payments & Transfers
  const navigateToPayments = () => {
    setActiveScreen("payments");
  };

  const navigateToGiftVouchers = () => {
    setActiveScreen("gift-vouchers");
  };

  const navigateToBillsUpi = () => {
    setActiveScreen("bills-upi");
  };

  const navigateToBankAccounts = () => {
    setActiveScreen("bank-accounts");
  };

  const navigateToReferral = () => {
    setActiveScreen("referral");
    setIsHomepageReferralOpen(false);
  };

  // Referral navigation props
  const referralNavigationProps = {
    onNavigateHome: navigateToHome,
    onOpenProfile: navigateToProfile,
    onOpenPayments: navigateToPayments,
    onOpenGiftVouchers: navigateToGiftVouchers,
    onOpenBillsUpi: navigateToBillsUpi,
    onOpenBankAccounts: navigateToBankAccounts,
    onSignOut: handleSignOut,
  };

  // Standalone page previews
  if (isBankUPIPreview) {
    return <BankAndUPI />;
  }

  // Gift Vouchers Preview
  if (isReferralPreview) {
    return <ReferralDashboard />;
  }

  if (isGiftVouchersPreview) {
    return <GiftVouchersScreen />;
  }
 
  // Bank Accounts Preview
  if (currentPage === "bank-accounts") {
    return <ManageBankAccounts />;
  }

  // Gift Vouchers Preview
  if (isGiftVouchersPreview) {
    return <GiftVouchersScreen />;
  }
 
  // Bank Accounts Preview
  if (currentPage === "bank-accounts") {
    return <ManageBankAccounts />;
  }
 
  // Payments & Transfers Preview
  if (currentPage === "payments") {
    return <PaymentsAndTransfersScreen />;
  }

  // Homepage preview with Referral Dashboard
  if (isHomePagePreview) {
    if (isHomepageReferralOpen) {
      return (
        <div className="min-h-screen bg-[#F5F7FB]">
          <ReferralDashboard {...referralNavigationProps} />

          <button
            type="button"
            onClick={() => setIsHomepageReferralOpen(false)}
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
          >
            ← Back to Home
          </button>
        </div>
      );
    }

    return (
      <HomePage
        userName={userName}
        userInitials={getInitials(userName)}
        onSignOut={handleSignOut}
        onOpenReferral={() => setIsHomepageReferralOpen(true)}
      />
    );
  // E-Kart Logistics Preview (?page=ekart)
  if (isEkartPreview) {
    return (
      <EkartLogisticsScreen
        onHome={() => {
          window.location.href = "/";
        }}
        onOpenPayments={() => {
          window.location.href = "/?page=payments";
        }}
        onOpenBillsUpi={() => {
          window.location.href = "/?page=bank-upi";
        }}
        onOpenBankAccounts={() => {
          window.location.href = "/?page=bank-accounts";
        }}
        onOpenGiftVouchers={() => {
          window.location.href = "/?page=gift-vouchers";
        }}
        onOpenProfile={() => {
          window.location.href = "/";
        }}
      />
    );
  }

 
  // Help Desk Preview
  if (isHelpDeskPreview) {
    return <HelpDeskScreen />;
  }
 
  // Referral Dashboard Preview
  if (isReferralPreview) {
    return <ReferralDashboard />;
  }
 

  // Homepage preview with Referral Dashboard
  if (isHomePagePreview) {
    if (isHomepageReferralOpen) {
      return (
        <div className="min-h-screen bg-[#F5F7FB]">
          <ReferralDashboard {...referralNavigationProps} />

          <button
            type="button"
            onClick={() => setIsHomepageReferralOpen(false)}
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
          >
            ← Back to Home
          </button>
        </div>
      );
    }

    return (
      <HomeScreen
        userName={userName}
        userInitials={getInitials(userName)}
        onSignOut={handleSignOut}
        onOpenProfile={navigateToProfile}
        cartEntries={cartEntries}
        setCartEntries={setCartEntries}
        onOpenReferral={() => setIsHomepageReferralOpen(true)}
      />
    );
  }

  // Homepage after login or guest preview
  if (isLoggedIn || isDemoPreview) {
    const displayName = isDemoPreview ? "Guest Preview" : userName;
 
    return (
      <div className="flex min-h-screen flex-col bg-[#F5F7FB]">
        {activeScreen === "home" ? (
          <>
            <HomeScreen
              userName={displayName}
              userInitials={getInitials(displayName)}
              onSignOut={handleSignOut}
              onOpenProfile={() => setActiveScreen("profile")}
              onOpenPayments={() => setActiveScreen("payments")}
              onOpenGiftVouchers={() => setActiveScreen("gift-vouchers")}
              onOpenBillsUpi={() => setActiveScreen("bills-upi")}
              onOpenBankAccounts={() => setActiveScreen("bank-accounts")}
              onOpenEkart={() => setActiveScreen("ekart")}
              onOpenProfile={navigateToProfile}
              onOpenPayments={navigateToPayments}
              onOpenGiftVouchers={navigateToGiftVouchers}
              onOpenBillsUpi={navigateToBillsUpi}
              onOpenBankAccounts={navigateToBankAccounts}
              onOpenReferral={navigateToReferral}
              onOpenEkart={() => setActiveScreen("ekart")}
              onOpenHelpDesk={() => setActiveScreen("help-desk")}
              cartEntries={cartEntries}
              setCartEntries={setCartEntries}
            />
 
            <Footerhomepage />
          </>
        ) : activeScreen === "payments" ? (
          <>
            <PaymentsAndTransfersScreen />

            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "gift-vouchers" ? (
          <>
            <GiftVouchersScreen />

            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "bills-upi" ? (
          <>
            <BankAndUPI />

            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "bank-accounts" ? (
          <>
            <ManageBankAccounts />

            <div onClickCapture={(e) => {
              const el = (e.target as HTMLElement).closest("a, button");
              if (el?.textContent?.trim() === "Home") {
                e.preventDefault();
                e.stopPropagation();
                setActiveScreen("home");
              }
            }}>
              <ManageBankAccounts />
            </div>
            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "ekart" ? (
          <>
            <EkartLogisticsScreen
              userName={displayName}
              userInitials={getInitials(displayName)}
              onHome={() => setActiveScreen("home")}
              onOpenPayments={() => setActiveScreen("payments")}
              onOpenBillsUpi={() => setActiveScreen("bills-upi")}
              onOpenBankAccounts={() => setActiveScreen("bank-accounts")}
              onOpenGiftVouchers={() => setActiveScreen("gift-vouchers")}
              onOpenProfile={() => setActiveScreen("profile")}
            />
            <button
              type="button"
              onClick={() => setActiveScreen("home")}
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "referral" ? (
          <>
            <ReferralDashboard {...referralNavigationProps} />

            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "help-desk" ? (
          <>
            <HelpDeskScreen />
            <button
              type="button"
              onClick={navigateToHome}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
            <Footerhomepage />
          </>
        ) : activeScreen === "help-desk" ? (
          <>
            <HelpDeskScreen
              userName={displayName}
              onHome={() => setActiveScreen("home")}
            />
            <Footerhomepage />
          </>
        ) : (
          <ProfileScreen
            userName={displayName}
            userInitials={getInitials(displayName)}
            onHome={navigateToHome}
            onOpenReferral={navigateToReferral}
            onSignOut={handleSignOut}
            cartEntries={cartEntries}
            onCartQuantityChange={handleCartQuantityChange}
            onCartRemove={handleCartRemove}
          />
        )}
      </div>
    );
  }
 
  // Login and Signup
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        activeAuth={authMode}
        onSignInClick={() => setAuthMode("signin")}
        onSignUpClick={() => setAuthMode("signup")}
        onHomeClick={() => setAuthMode("signin")}
        onPreviewClick={handleOpenDemoPreview}
      />
 
      <div className="flex flex-1 flex-col">
        {authMode === "signin" ? (
          <LoginScreen
            onSwitchToSignUp={() => setAuthMode("signup")}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <SignUpScreen onSwitchToSignIn={() => setAuthMode("signin")} />
        )}
      </div>
 
      <Footer />
    </div>
  );
}
 
export default App;
 

export default App;
