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
import { EkartLogisticsScreen } from "./screens/EkartLogisticsScreen";

import type { CartEntry } from "./components/home/CartDrawer";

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

  const [activeScreen, setActiveScreen] = useState<
    | "home"
    | "profile"
    | "payments"
    | "gift-vouchers"
    | "bills-upi"
    | "bank-accounts"
    | "ekart"
  >("home");

  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  const currentPage = new URLSearchParams(window.location.search).get("page");

  const isReferralPreview = currentPage === "referral";
  const isGiftVouchersPreview = currentPage === "gift-vouchers";
  const isBankUPIPreview = currentPage === "bank-upi";
  const isEkartPreview = currentPage === "ekart";

  function handleLoginSuccess(identifier?: string) {
    setIsDemoPreview(false);
    setUserName(formatDisplayName(identifier));
    setIsLoggedIn(true);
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
  }

  // Bank and UPI standalone preview
  if (isBankUPIPreview) {
    return <BankAndUPI />;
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

  // Referral Dashboard Preview
  if (isReferralPreview) {
    return <ReferralDashboard />;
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
              onClick={() => setActiveScreen("home")}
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
              onClick={() => setActiveScreen("home")}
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
              onClick={() => setActiveScreen("home")}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : activeScreen === "bank-accounts" ? (
          <>
            <ManageBankAccounts />
            <button
              type="button"
              onClick={() => setActiveScreen("home")}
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
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
            >
              ← Back to Home
            </button>
          </>
        ) : (
          <ProfileScreen
            userName={displayName}
            userInitials={getInitials(displayName)}
            onHome={() => setActiveScreen("home")}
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