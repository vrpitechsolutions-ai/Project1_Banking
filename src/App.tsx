
import { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import ReferralDashboard from "./screens/ReferralDashboard";

function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  const isReferralPreview =
    new URLSearchParams(window.location.search).get("page") === "referral";

  if (isReferralPreview) {
    return <ReferralDashboard />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8FC]">
      <Navbar
        activeAuth={authMode}
        onSignInClick={() => setAuthMode("signin")}
        onSignUpClick={() => setAuthMode("signup")}
      />

      {authMode === "signin" ? (
        <LoginScreen
          onSwitchToSignUp={() => setAuthMode("signup")}
        />
      ) : (
        <SignUpScreen
          onSwitchToSignIn={() => setAuthMode("signin")}
        />
      )}

      <Footer />
    </div>
  );
}

export default App;
