import { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import SocialAuthScreen from "./screens/SocialAuthScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";

function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "reset">(
    "signin"
  );
  const [socialProvider, setSocialProvider] = useState<
    "google" | "apple" | null
  >(null);
  const [resetEmail, setResetEmail] = useState<string>("");

  const handleOpenSocial = (provider: "google" | "apple") => {
    setSocialProvider(provider);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8FC]">
      <Navbar
        activeAuth={authMode === "signup" ? "signup" : "signin"}
        onSignInClick={() => {
          setSocialProvider(null);
          setAuthMode("signin");
        }}
        onSignUpClick={() => {
          setSocialProvider(null);
          setAuthMode("signup");
        }}
      />

      {socialProvider ? (
        <SocialAuthScreen
          provider={socialProvider}
          onBack={() => setSocialProvider(null)}
          onSuccess={(email) => {
            console.log(`Authenticated via ${socialProvider}:`, email);
            setSocialProvider(null);
          }}
        />
      ) : authMode === "reset" ? (
        <ResetPasswordScreen
          initialEmail={resetEmail}
          onBackToLogin={() => setAuthMode("signin")}
        />
      ) : authMode === "signin" ? (
        <LoginScreen
          onSwitchToSignUp={() => {
            setSocialProvider(null);
            setAuthMode("signup");
          }}
          onSocialAuth={handleOpenSocial}
          onOpenResetPassword={(email) => {
            setResetEmail(email);
            setAuthMode("reset");
          }}
        />
      ) : (
        <SignUpScreen
          onSwitchToSignIn={() => {
            setSocialProvider(null);
            setAuthMode("signin");
          }}
          onSocialAuth={handleOpenSocial}
        />
      )}

      <Footer />
    </div>
  );
}

export default App;