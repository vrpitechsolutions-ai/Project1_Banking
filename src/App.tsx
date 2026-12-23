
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

  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "RS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("Rajesh S.");

  const isReferralPreview =
    new URLSearchParams(window.location.search).get("page") === "referral";

  function handleLoginSuccess(identifier?: string) {
    setUserName(formatDisplayName(identifier));
    setIsLoggedIn(true);
  }

  function handleSignOut() {
    setIsLoggedIn(false);
    setAuthMode("signin");
    setUserName("Rajesh S.");
  }

  // Referral Dashboard preview
  if (isReferralPreview) {
    return <ReferralDashboard />;
  }

  // Homepage after login
  if (isLoggedIn) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F5F7FB]">
        <HomePage
          userName={userName}
          userInitials={getInitials(userName)}
          onSignOut={handleSignOut}
        />
        <Footerhomepage />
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
