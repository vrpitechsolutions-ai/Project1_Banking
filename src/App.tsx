import { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
 
function App() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
 
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8FC]">
      <Navbar
        activeAuth={authMode}
        onSignInClick={() => setAuthMode("signin")}
        onSignUpClick={() => setAuthMode("signup")}
      />
 
      {authMode === "signin" ? (
        <LoginScreen onSwitchToSignUp={() => setAuthMode("signup")} />
      ) : (
        <SignupScreen onSwitchToSignIn={() => setAuthMode("signin")} />
      )}
 
      <Footer />
    </div>
  );
}
 
export default App;
 