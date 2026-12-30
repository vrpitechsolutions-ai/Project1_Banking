
import { useState, type ReactNode } from "react";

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
import ServicesScreen from "./screens/ServicesScreen";

import type { CartEntry } from "./components/home/CartDrawer";

type AppScreen =
  | "home"
  | "profile"
  | "payments"
  | "gift-vouchers"
  | "bills-upi"
  | "bank-accounts";

type AppLocation = {
  authMode: "signin" | "signup";
  isLoggedIn: boolean;
  isDemoPreview: boolean;
  isServicesOpen: boolean;
  activeScreen: AppScreen;
};

function BackButton({
  onBack,
  label = "Back",
}: {
  onBack: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onBack}
      aria-label="Go back to previous page"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#0b2f78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800"
    >
      ← {label}
    </button>
  );
}

function StandalonePreview({
  children,
  onBack,
}: {
  children: ReactNode;
  onBack: () => void;
}) {
  return (
    <>
      {children}
      <BackButton onBack={onBack} />
    </>
  );
}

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
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [homeSection, setHomeSection] = useState("home");
  const [navigationHistory, setNavigationHistory] = useState<AppLocation[]>([]);

  const [activeScreen, setActiveScreen] = useState<AppScreen>("home");

  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  const currentPage = new URLSearchParams(window.location.search).get("page");

  const isReferralPreview = currentPage === "referral";
  const isGiftVouchersPreview = currentPage === "gift-vouchers";

  const isBankUPIPreview =
    new URLSearchParams(window.location.search).get("page") === "bank-upi";

  function getCurrentLocation(): AppLocation {
    return {
      authMode,
      isLoggedIn,
      isDemoPreview,
      isServicesOpen,
      activeScreen,
    };
  }

  function saveCurrentLocation() {
    const currentLocation = getCurrentLocation();
    setNavigationHistory((history) => [...history, currentLocation]);
  }

  function handleBack() {
    const previousLocation = navigationHistory[navigationHistory.length - 1];
    if (previousLocation) {
      setNavigationHistory((history) => history.slice(0, -1));
      setAuthMode(previousLocation.authMode);
      setIsLoggedIn(previousLocation.isLoggedIn);
      setIsDemoPreview(previousLocation.isDemoPreview);
      setIsServicesOpen(previousLocation.isServicesOpen);
      setActiveScreen(previousLocation.activeScreen);
      return;
    }

    if (isServicesOpen) {
      setIsServicesOpen(false);
    } else if (authMode === "signup") {
      setAuthMode("signin");
    } else if (activeScreen !== "home") {
      setActiveScreen("home");
    }
  }

  function handleStandaloneBack() {
    if (
      document.referrer &&
      document.referrer.startsWith(window.location.origin)
    ) {
      window.history.back();
      return;
    }

    window.location.assign("/");
  }

  function openAuthMode(mode: "signin" | "signup") {
    saveCurrentLocation();
    setAuthMode(mode);
  }

  function openAppScreen(screen: AppScreen) {
    saveCurrentLocation();
    setActiveScreen(screen);
  }

  function openServices() {
    saveCurrentLocation();
    setIsServicesOpen(true);
  }

  function handleLoginSuccess(identifier?: string) {
    saveCurrentLocation();
    setIsDemoPreview(false);
    setUserName(formatDisplayName(identifier));
    setIsLoggedIn(true);
  }

  function handleOpenDemoPreview() {
    saveCurrentLocation();
    setIsDemoPreview(true);
    setActiveScreen("home");
    setHomeSection("home");
  }

  function handleServicesNavigation(item: string) {
    if (item === "Services HUB") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    saveCurrentLocation();
    setIsServicesOpen(false);
    setIsDemoPreview(true);

    if (item === "Financial Services") {
      setActiveScreen("bills-upi");
      return;
    }
    if (item === "Gift Cards") {
      setActiveScreen("gift-vouchers");
      return;
    }

    setActiveScreen("home");
    setHomeSection(
      item === "E-Commerce" ? "ecommerce" : item === "E-Kart" ? "e-kart" : "home",
    );
  }

  function handleCartQuantityChange(
    productId: string,
    quantity: number,
  ) {
    setCartEntries((current) =>
      quantity < 1
        ? current.filter((entry) => entry.product.id !== productId)
        : current.map((entry) =>
            entry.product.id === productId
              ? { ...entry, quantity }
              : entry,
          ),
    );
  }

  function handleCartRemove(productId: string) {
    setCartEntries((current) =>
      current.filter((entry) => entry.product.id !== productId),
    );
  }

  function handleSignOut() {
    setNavigationHistory([]);
    setIsLoggedIn(false);
    setIsDemoPreview(false);
    setAuthMode("signin");
    setUserName("Customer");
    setActiveScreen("home");
  }

  // Bank and UPI standalone preview
  if (isBankUPIPreview) {
    return (
      <StandalonePreview onBack={handleStandaloneBack}>
        <BankAndUPI />
      </StandalonePreview>
    );
  }

  // Referral Dashboard preview
  // Gift Vouchers Preview
  if (isGiftVouchersPreview) {
    return (
      <StandalonePreview onBack={handleStandaloneBack}>
        <GiftVouchersScreen />
      </StandalonePreview>
    );
  }

  // Bank Accounts Preview
  if (new URLSearchParams(window.location.search).get("page") === "bank-accounts") {
    return (
      <StandalonePreview onBack={handleStandaloneBack}>
        <ManageBankAccounts />
      </StandalonePreview>
    );
  }

  // Payments & Transfers Preview
  if (new URLSearchParams(window.location.search).get("page") === "payments") {
    return (
      <StandalonePreview onBack={handleStandaloneBack}>
        <PaymentsAndTransfersScreen />
      </StandalonePreview>
    );
  }

  // Referral Dashboard Preview
  if (isReferralPreview) {
    return (
      <StandalonePreview onBack={handleStandaloneBack}>
        <ReferralDashboard />
      </StandalonePreview>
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
              initialSection={homeSection}
              onSignOut={handleSignOut}
              onOpenProfile={() => openAppScreen("profile")}
              onOpenPayments={() => openAppScreen("payments")}
              onOpenGiftVouchers={() => openAppScreen("gift-vouchers")}
              onOpenBillsUpi={() => openAppScreen("bills-upi")}
              onOpenBankAccounts={() => openAppScreen("bank-accounts")}
              cartEntries={cartEntries}
              setCartEntries={setCartEntries}
            />

            <Footerhomepage />
            {isDemoPreview && navigationHistory.length > 0 && (
              <BackButton onBack={handleBack} />
            )}
          </>
        ) : activeScreen === "payments" ? (
          <>
            <PaymentsAndTransfersScreen />
            <BackButton onBack={handleBack} />
          </>
        ) : activeScreen === "gift-vouchers" ? (
          <>
            <GiftVouchersScreen />
            <BackButton onBack={handleBack} />
          </>
        ) : activeScreen === "bills-upi" ? (
          <>
            <BankAndUPI />
            <BackButton onBack={handleBack} />
          </>
        ) : activeScreen === "bank-accounts" ? (
          <>
            <ManageBankAccounts />
            <BackButton onBack={handleBack} />
          </>
        ) : (
          <ProfileScreen
            userName={displayName}
            userInitials={getInitials(displayName)}
            onHome={handleBack}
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
      {isServicesOpen ? (
          <ServicesScreen
            onBack={handleBack}
            onNavigationSelect={handleServicesNavigation}
          />
      ) : (
        <>
          <Navbar
            activeAuth={authMode}
            onSignInClick={() => openAuthMode("signin")}
            onSignUpClick={() => openAuthMode("signup")}
            onHomeClick={() => openAuthMode("signin")}
            onPreviewClick={handleOpenDemoPreview}
            onServicesClick={openServices}
          />

          <div className="flex flex-1 flex-col">
            {authMode === "signin" ? (
              <LoginScreen
                onSwitchToSignUp={() => openAuthMode("signup")}
                onLoginSuccess={handleLoginSuccess}
              />
            ) : (
              <SignUpScreen
                onSwitchToSignIn={handleBack}
              />
            )}
          </div>

          <Footer />
        </>
      )}
    </div>
  );
}

export default App;
