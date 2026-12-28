
import { useState } from "react";

// Common Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Authentication Screens
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import SocialAuthScreen from "./screens/SocialAuthScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";
import ServicesScreen from "./screens/ServicesScreen";

// CSS
import "./App.css";

// Authentication Types
type AuthMode = "signin" | "signup" | "reset";

type SocialProvider = "google" | "apple";

function App() {

  // Authentication State
  const [authMode, setAuthMode] = useState<AuthMode>("signin");

  const [socialProvider, setSocialProvider] =
    useState<SocialProvider | null>(null);

  const [resetEmail, setResetEmail] = useState("");

  // Set true to open Services page directly
  // Set false to open Login page first
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  // Open Google or Apple Authentication
  const handleOpenSocial = (provider: SocialProvider) => {
    setSocialProvider(provider);
  };

  // Open Sign In
  const handleSignIn = () => {
    setSocialProvider(null);
    setAuthMode("signin");
    setIsAuthenticated(false);
  };

  // Open Sign Up
  const handleSignUp = () => {
    setSocialProvider(null);
    setAuthMode("signup");
    setIsAuthenticated(false);
  };

  // Open Reset Password
  const handleResetPassword = (email: string) => {
    setResetEmail(email);
    setSocialProvider(null);
    setAuthMode("reset");
    setIsAuthenticated(false);
  };

  // Successful Social Authentication
  const handleSocialSuccess = (email: string) => {
    console.log(
      `Authenticated via ${socialProvider}:`,
      email
    );

    setSocialProvider(null);
    setIsAuthenticated(true);
  };

  return (
    <div className="app min-h-screen flex flex-col bg-[#F8F8FC]">

      {/* COMMON NAVIGATION */}

      {!isAuthenticated && (
        <Navbar
          activeAuth={
            authMode === "signup" ? "signup" : "signin"
          }
          onSignInClick={handleSignIn}
          onSignUpClick={handleSignUp}
        />
      )}

      <main className="flex-1">

        {/* AUTHENTICATION SECTION */}

        {!isAuthenticated ? (

          socialProvider ? (

            <SocialAuthScreen
              provider={socialProvider}
              onBack={() => setSocialProvider(null)}
              onSuccess={handleSocialSuccess}
            />

          ) : authMode === "reset" ? (

            <ResetPasswordScreen
              initialEmail={resetEmail}
              onBackToLogin={handleSignIn}
            />

          ) : authMode === "signin" ? (

            <LoginScreen
              onSwitchToSignUp={handleSignUp}
              onSocialAuth={handleOpenSocial}
              onOpenResetPassword={handleResetPassword}
            />

          ) : (

            <SignUpScreen
              onSwitchToSignIn={handleSignIn}
              onSocialAuth={handleOpenSocial}
            />

          )

        ) : (
          <ServicesScreen />
        )}

      </main>

      {/* AUTHENTICATION FOOTER */}

      {!isAuthenticated && <Footer />}

    </div>
  );
}

export default App;
