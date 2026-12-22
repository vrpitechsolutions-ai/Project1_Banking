import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import InfoPanel from "../components/InfoPanel";
import LoginForm from "../components/LoginForm";

type LoginScreenProps = {
  onSwitchToSignUp: () => void;
  onLoginSuccess?: (identifier?: string) => void;
};

type View = "login" | "social" | "reset";
type ResetStep = "choose" | "otp" | "new-password" | "done";

const RESET_WINDOW_SECONDS = 8 * 60; // 8-minute timer

function LoginScreen({ onSwitchToSignUp, onLoginSuccess }: LoginScreenProps) {
  const [view, setView] = useState<View>("login");

  // Social Auth state
  const [socialProvider, setSocialProvider] = useState<
    "google" | "apple" | null
  >(null);
  const [socialEmail, setSocialEmail] = useState("");
  const [socialError, setSocialError] = useState("");
  const [socialDone, setSocialDone] = useState(false);

  // Reset Password state
  const [resetStep, setResetStep] = useState<ResetStep>("choose");
  const [timeLeft, setTimeLeft] = useState<number>(RESET_WINDOW_SECONDS);
  const [channel, setChannel] = useState<"mobile" | "email">("email");
  const [initialEmail, setInitialEmail] = useState<string>("");
  const [destination, setDestination] = useState<string>("");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpErrorModal, setOtpErrorModal] = useState<string>("");

  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const [resetError, setResetError] = useState<string>("");

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const newPasswordRef = useRef<HTMLInputElement | null>(null);

  // Reset countdown timer
  useEffect(() => {
    if (view !== "reset" || timeLeft <= 0 || resetStep === "done") return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [view, timeLeft, resetStep]);

  const isExpired = timeLeft <= 0;
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");

  // Handlers to open views from LoginForm
  const handleOpenSocial = (provider: "google" | "apple") => {
    setSocialProvider(provider);
    setSocialEmail("");
    setSocialError("");
    setSocialDone(false);
    setView("social");
  };

  const handleOpenReset = (email: string) => {
    setInitialEmail(email);
    setDestination(email);
    setChannel("email");
    setResetStep("choose");
    setTimeLeft(RESET_WINDOW_SECONDS);
    setOtp(["", "", "", "", "", ""]);
    setNewPassword("");
    setConfirmPassword("");
    setResetError("");
    setOtpErrorModal("");
    setView("reset");
  };

  // Social submit -> redirect to Home Page
  const handleSocialContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialError("");
    const providerName = socialProvider === "google" ? "Google" : "Apple";

    if (!socialEmail.trim() || !socialEmail.includes("@")) {
      setSocialError(`Please enter a valid ${providerName} email address.`);
      return;
    }

    const authenticatedEmail = socialEmail.trim();
    setSocialDone(true);
    window.setTimeout(() => {
      console.log(`Authenticated via ${socialProvider}:`, authenticatedEmail);
      setSocialProvider(null);
      if (onLoginSuccess) {
        onLoginSuccess(authenticatedEmail);
      } else {
        setView("login");
      }
    }, 800);
  };

  // Password validation rules
  const passwordRules = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };

  const isPasswordStrong =
    passwordRules.length &&
    passwordRules.upper &&
    passwordRules.lower &&
    passwordRules.number &&
    passwordRules.special;

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const blockPasswordCopyPaste = (
    e:
      | React.ClipboardEvent<HTMLInputElement>
      | React.MouseEvent<HTMLInputElement>,
  ) => {
    e.preventDefault();
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");

    if (isExpired) {
      setResetError("This reset link has expired. Please request a new one.");
      return;
    }

    if (channel === "mobile") {
      const digits = destination.replace(/\D/g, "");
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setResetError("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
      setDestination(digits);
    } else if (!destination.trim() || !destination.includes("@")) {
      setResetError("Please enter a valid registered email address.");
      return;
    }

    setOtp(["", "", "", "", "", ""]);
    setResetStep("otp");
    window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
  };

  const handleOtpChange = (index: number, value: string) => {
    const char = value.replace(/\s/g, "").slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = char;
    setOtp(nextOtp);

    if (char && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleVerifyOtp();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\s/g, "")
      .slice(0, 6);
    if (!pasted) return;
    const nextOtp = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      nextOtp[idx] = ch;
    });
    setOtp(nextOtp);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = () => {
    if (isExpired) {
      setResetError("This reset link has expired. Please request a new one.");
      return;
    }

    const code = otp.join("");
    if (!/^\d{6}$/.test(code)) {
      setOtpErrorModal(
        "Invalid OTP format. Letters and special symbols are not allowed—please enter a valid 6-digit numeric OTP.",
      );
      return;
    }

    setResetError("");
    setOtpErrorModal("");
    setResetStep("new-password");
    window.setTimeout(() => newPasswordRef.current?.focus(), 50);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");

    if (isExpired) {
      setResetError("This reset link has expired. Please request a new one.");
      return;
    }

    if (!isPasswordStrong) {
      setResetError(
        "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special symbol.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    setResetStep("done");
    window.setTimeout(() => {
      setView("login");
    }, 1800);
  };

  // SOCIAL AUTH VIEW
  if (view === "social" && socialProvider) {
    const isGoogle = socialProvider === "google";
    const providerName = isGoogle ? "Google" : "Apple";

    return (
      <main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-4 sm:py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
          <button
            type="button"
            onClick={() => setView("login")}
            className="mb-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#09296b]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 shadow-sm">
              {isGoogle ? (
                <svg className="h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6 fill-black"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Continue with {providerName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Quick sign in or sign up for Bharat Commerce &amp; Pay
            </p>
          </div>

          {socialDone ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              <p className="text-sm font-semibold text-emerald-800">
                Connected with {providerName}!
              </p>
              <p className="break-all text-xs text-emerald-700">
                {socialEmail}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSocialContinue} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  {providerName} Email Address
                </label>
                <input
                  type="email"
                  autoFocus
                  value={socialEmail}
                  onChange={(e) => {
                    setSocialEmail(e.target.value);
                    setSocialError("");
                  }}
                  placeholder={isGoogle ? "you@gmail.com" : "you@icloud.com"}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/15 sm:text-sm"
                />
              </div>

              {socialError && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                  {socialError}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[42px] w-full cursor-pointer rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#082B73]"
              >
                Sign Up / Log In with {providerName}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>Protected by Bharat Commerce &amp; Pay OAuth 2.0</span>
          </div>
        </div>
      </main>
    );
  }

  // RESET PASSWORD VIEW
  if (view === "reset") {
    return (
      <main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6 sm:py-8 lg:py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_50px_-12px_rgba(9,41,107,0.12)] sm:rounded-[20px] sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setView("login")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#09296b]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </button>

            {resetStep !== "done" && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  isExpired
                    ? "bg-red-50 text-red-700"
                    : "bg-[#eef4ff] text-[#09296b]"
                }`}
              >
                <Clock3 className="h-3.5 w-3.5" />
                {isExpired ? "Link Expired" : `${minutes}:${seconds} left`}
              </span>
            )}
          </div>

          <h2 className="text-[20px] font-bold tracking-tight text-slate-900 sm:text-[22px]">
            Reset your password
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {resetStep === "choose" &&
              "Verify your identity via Mobile Number or Email OTP before creating a new password."}
            {resetStep === "otp" &&
              `Enter the 6-digit OTP sent to ${
                channel === "mobile" ? `+91 ${destination}` : destination
              }.`}
            {resetStep === "new-password" &&
              "Create a strong new password for your Bharat Commerce & Pay account."}
            {resetStep === "done" &&
              "Your password has been updated. Redirecting you to Sign In..."}
          </p>

          {resetError && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {resetError}
            </div>
          )}

          {resetStep === "choose" && (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setChannel("email");
                    setDestination(initialEmail);
                    setResetError("");
                  }}
                  className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition sm:gap-2 ${
                    channel === "email"
                      ? "border-[#09296b] bg-[#eef4ff] text-[#09296b]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Email OTP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChannel("mobile");
                    setDestination("");
                    setResetError("");
                  }}
                  className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition sm:gap-2 ${
                    channel === "mobile"
                      ? "border-[#09296b] bg-[#eef4ff] text-[#09296b]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Smartphone className="h-4 w-4 shrink-0" />
                  <span>Mobile OTP</span>
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {channel === "email"
                    ? "Registered Email Address"
                    : "Registered Mobile Number"}
                </label>
                {channel === "mobile" ? (
                  <div className="flex w-full items-center overflow-hidden rounded-lg border border-slate-300 focus-within:border-[#09296b] focus-within:ring-2 focus-within:ring-[#09296b]/15">
                    <span className="shrink-0 border-r border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-700 sm:px-3 sm:py-2">
                      IN +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoFocus
                      maxLength={10}
                      value={destination}
                      onChange={(e) => {
                        setDestination(
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        );
                        setResetError("");
                      }}
                      placeholder="Enter 10-digit mobile number"
                      className="min-w-0 flex-1 px-3 py-2.5 text-base text-slate-900 outline-none sm:py-2 sm:text-sm"
                    />
                  </div>
                ) : (
                  <input
                    type="email"
                    autoFocus
                    value={destination}
                    onChange={(e) => {
                      setDestination(e.target.value);
                      setResetError("");
                    }}
                    placeholder="Enter registered email"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 outline-none focus:border-[#09296b] focus:ring-2 focus:ring-[#09296b]/15 sm:py-2 sm:text-sm"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isExpired}
                className="min-h-[42px] w-full cursor-pointer rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white transition hover:bg-[#082B73] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send Verification OTP
              </button>
            </form>
          )}

          {resetStep === "otp" && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    aria-label={`OTP character ${index + 1}`}
                    className="h-11 w-full min-w-0 rounded-lg border border-slate-300 text-center text-base font-bold text-slate-900 outline-none focus:border-[#09296b] focus:ring-2 focus:ring-[#09296b]/20 sm:h-10"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isExpired}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white transition hover:bg-[#082B73] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                Verify OTP
              </button>

              <button
                type="button"
                onClick={() => setResetStep("choose")}
                className="w-full cursor-pointer text-xs font-semibold text-[#09296b] hover:underline"
              >
                Change delivery method / Resend OTP
              </button>
            </div>
          )}

          {resetStep === "new-password" && (
            <form onSubmit={handleUpdatePassword} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    ref={newPasswordRef}
                    type={showNewPassword ? "text" : "password"}
                    autoFocus
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setResetError("");
                    }}
                    onCopy={blockPasswordCopyPaste}
                    onCut={blockPasswordCopyPaste}
                    onPaste={blockPasswordCopyPaste}
                    onContextMenu={blockPasswordCopyPaste}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-3 pr-10 text-base text-slate-900 outline-none focus:border-[#09296b] focus:ring-2 focus:ring-[#09296b]/15 sm:py-2 sm:pr-9 sm:text-sm"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={
                      showNewPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowNewPassword((p) => !p)}
                    className="absolute right-2.5 cursor-pointer text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setResetError("");
                    }}
                    onCopy={blockPasswordCopyPaste}
                    onCut={blockPasswordCopyPaste}
                    onPaste={blockPasswordCopyPaste}
                    onContextMenu={blockPasswordCopyPaste}
                    placeholder="Re-enter new password"
                    className={`w-full rounded-lg border py-2.5 pl-3 pr-10 text-base text-slate-900 outline-none focus:ring-2 sm:py-2 sm:pr-9 sm:text-sm ${
                      confirmPassword.length > 0 && !passwordsMatch
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : passwordsMatch
                          ? "border-emerald-500 focus:border-emerald-600 focus:ring-emerald-500/15"
                          : "border-slate-300 focus:border-[#09296b] focus:ring-[#09296b]/15"
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowConfirmPassword((p) => !p)}
                    className="absolute right-2.5 cursor-pointer text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-y-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] min-[380px]:grid-cols-2 min-[380px]:gap-x-2">
                {[
                  { label: "8+ characters", ok: passwordRules.length },
                  { label: "Uppercase (A-Z)", ok: passwordRules.upper },
                  { label: "Lowercase (a-z)", ok: passwordRules.lower },
                  { label: "Number (0-9)", ok: passwordRules.number },
                  { label: "Special symbol", ok: passwordRules.special },
                  { label: "Passwords match", ok: passwordsMatch },
                ].map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 ${
                      rule.ok
                        ? "font-medium text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >
                    <Check
                      className={`h-3 w-3 shrink-0 ${
                        rule.ok ? "text-emerald-600" : "text-slate-300"
                      }`}
                    />
                    {rule.label}
                  </span>
                ))}
              </div>

              <button
                type="submit"
                disabled={isExpired}
                className="min-h-[42px] w-full cursor-pointer rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white transition hover:bg-[#082B73] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Update Password
              </button>
            </form>
          )}

          {resetStep === "done" && (
            <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
              <p className="text-sm font-bold text-emerald-800">
                Password Updated Successfully!
              </p>
              <p className="text-xs text-emerald-700">
                Redirecting you to the Sign In page...
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>RBI Certified Security • NPCI PPI Standard v2</span>
          </div>
        </div>

        {otpErrorModal && (
          <div
            role="alertdialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[1px]"
          >
            <div className="max-h-[90dvh] w-full max-w-[360px] overflow-y-auto rounded-xl border border-red-200 bg-white p-4 shadow-xl sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <AlertCircle size={17} />
                  </div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    Invalid 6-Digit OTP
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpErrorModal("");
                    otpRefs.current[0]?.focus();
                  }}
                  aria-label="Close OTP error dialog"
                  className="shrink-0 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {otpErrorModal}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setOtpErrorModal("");
                  otpRefs.current[0]?.focus();
                }}
                className="mt-5 flex h-[40px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#09296b] text-xs font-semibold text-white hover:bg-[#082B73]"
              >
                Re-enter Valid OTP
              </button>
            </div>
          </div>
        )}
      </main>
    );
  }

  // DEFAULT LOGIN VIEW (stacked on mobile/tablet, side-by-side from lg)
  return (
    <main className="flex flex-1 items-center justify-center px-3 py-5 sm:px-6 sm:py-8 lg:py-10">
      <div className="flex w-full max-w-[800px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-12px_rgba(9,41,107,0.12)] sm:rounded-[20px] lg:flex-row">
        <div className="flex w-full shrink-0 overflow-hidden bg-[#09296b] lg:w-[44%] [&>*]:h-full [&>*]:w-full [&>*]:rounded-none">
          <InfoPanel />
        </div>

        <div className="flex w-full min-w-0 flex-1 bg-white lg:w-[56%] [&>*]:h-full [&>*]:w-full">
          <LoginForm
            onSwitchToSignUp={onSwitchToSignUp}
            onSocialAuth={handleOpenSocial}
            onOpenResetPassword={handleOpenReset}
            onLoginSuccess={onLoginSuccess}
          />
        </div>
      </div>
    </main>
  );
}

export default LoginScreen;
