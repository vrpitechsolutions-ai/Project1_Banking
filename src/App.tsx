
import { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Footerhomepage from "./components/Footerhomepage";
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import ReferralDashboard from "./screens/ReferralDashboard";
import HomePage from "./screens/Homepage/HomePage";

function formatDisplayName(input?: string): string {
  const value = input?.trim();
  if (!value) return "Rajesh S.";
  if (/^\+?\d[\d\s-]{7,}$/.test(value)) return "Rajesh S.";

  const rawName = value.includes("@") ? value.split("@")[0] : value;
  const cleaned = rawName.replace(/[._-]+/g, " ").trim();

  if (!cleaned) return "Rajesh S.";

import HomeScreen from "./screens/Homescreen";
import ProfileScreen from "./screens/ProfileScreen";
import type { CartEntry } from "./components/home/CartDrawer";

function formatDisplayName(input?: string): string {
  const value = input?.trim();
  if (!value || /^\+?\d[\d\s-]{7,}$/.test(value)) return "Customer";
  const rawName = value.includes("@") ? value.split("@")[0] : value;
  const cleaned = rawName.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "Customer";
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "RS";
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDemoPreview, setIsDemoPreview] = useState(false);
  const [userName, setUserName] = useState("Customer");
  const [activeScreen, setActiveScreen] = useState<"home" | "profile">("home");
  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  const isReferralPreview =
    new URLSearchParams(window.location.search).get("page") === "referral";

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

  // Referral Dashboard preview
  if (isReferralPreview) {
    return <ReferralDashboard />;
  }

  // Homepage after login
  if (isLoggedIn) {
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
              cartEntries={cartEntries}
              setCartEntries={setCartEntries}
            />
            <Footerhomepage />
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
          <SignUpScreen
            onSwitchToSignIn={() => setAuthMode("signin")}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}

export default App;
