import { useEffect, useRef, useState } from "react";

import type {
  ChangeEvent,
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
} from "react";

import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";

import { parsePhoneNumberFromString } from "libphonenumber-js";

import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  Mail,
  Pencil,
  Send,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

type LoginMethod = "mobile" | "email";

type OtpDigits = string[];

type InputReference = HTMLInputElement | null;

// ==========================================
// CONSTANTS
// ==========================================

const OTP_LENGTH: number = 6;
const RESEND_SECONDS: number = 24;
const MOBILE_LENGTH: number = 10;
const INDIA_COUNTRY_CODE: string = "+91";

// ==========================================
// HELPERS
// ==========================================

const createEmptyOtp = (): OtpDigits =>
  Array<string>(OTP_LENGTH).fill("");

const sanitizeMobile = (value: string): string =>
  value.replace(/\D/g, "").slice(0, MOBILE_LENGTH);

// ==========================================
// LOGIN FORM
// ==========================================

function LoginForm() {
  // LOGIN METHOD

  const [loginMethod, setLoginMethod] =
    useState<LoginMethod>("mobile");

  // MOBILE NUMBER

  const [mobile, setMobile] = useState<string>("");

  const [editingMobile, setEditingMobile] =
    useState<boolean>(true);

  const [isMobileSaved, setIsMobileSaved] =
    useState<boolean>(false);

  const [showConfirmModal, setShowConfirmModal] =
    useState<boolean>(false);

  const mobileInputRef =
    useRef<HTMLInputElement | null>(null);

  // OTP

  const [otp, setOtp] = useState<OtpDigits>(
    createEmptyOtp()
  );

  const inputRefs = useRef<InputReference[]>([]);

  const [timer, setTimer] = useState<number>(
    RESEND_SECONDS
  );

  const [otpErrorModal, setOtpErrorModal] =
    useState<string>("");

  // EMAIL

  const [email, setEmail] = useState<string>("");

  const [password, setPassword] = useState<string>("");

  // MESSAGES

  const [error, setError] = useState<string>("");

  const [message, setMessage] = useState<string>("");

  // ==========================================
  // OTP TIMER
  // ==========================================

  useEffect((): (() => void) | undefined => {
    if (
      loginMethod !== "mobile" ||
      !isMobileSaved ||
      timer <= 0
    ) {
      return undefined;
    }

    const timeout: number = window.setTimeout(() => {
      setTimer((previous: number): number =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return (): void => {
      window.clearTimeout(timeout);
    };
  }, [timer, loginMethod, isMobileSaved]);

  // ==========================================
  // MOBILE VALIDATION
  // ==========================================

  const isMobileValid = (value: string): boolean => {
    if (!/^[6-9]\d{9}$/.test(value)) {
      return false;
    }

    try {
      const phoneNumber = parsePhoneNumberFromString(
        `${INDIA_COUNTRY_CODE}${value}`,
        "IN"
      );

      return (
        phoneNumber !== undefined &&
        phoneNumber.country === "IN" &&
        phoneNumber.isValid()
      );
    } catch {
      return false;
    }
  };

  // ==========================================
  // MOBILE INPUT CHANGE
  // ==========================================

  const handleMobileChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const value: string = sanitizeMobile(
      event.target.value
    );

    setMobile(value);
    setIsMobileSaved(false);
    setOtp(createEmptyOtp());
    setTimer(RESEND_SECONDS);
    setError("");
    setMessage("");
  };

  // ==========================================
  // SAVE / CHANGE MOBILE
  // ==========================================

  const handleMobileEdit = (): void => {
    // CHANGE MODE

    if (!editingMobile) {
      setEditingMobile(true);
      setIsMobileSaved(false);

      setOtp(createEmptyOtp());
      setTimer(RESEND_SECONDS);

      setError("");
      setMessage("");

      window.setTimeout((): void => {
        mobileInputRef.current?.focus();
      }, 0);

      return;
    }

    // SAVE MODE -> VALIDATE THEN OPEN CONFIRMATION POPUP

    if (mobile.length === 0) {
      setError("Please enter your mobile number.");
      mobileInputRef.current?.focus();
      return;
    }

    if (!isMobileValid(mobile)) {
      setError(
        "Please enter a valid 10-digit Indian mobile number."
      );

      mobileInputRef.current?.focus();
      return;
    }

    setError("");
    setMessage("");
    setShowConfirmModal(true);
  };

  // ==========================================
  // MODAL ACTIONS (EDIT / SEND OTP)
  // ==========================================

  const handleConfirmModalEdit = (): void => {
    setShowConfirmModal(false);
    setEditingMobile(true);
    setIsMobileSaved(false);

    window.setTimeout((): void => {
      mobileInputRef.current?.focus();
    }, 0);
  };

  const handleConfirmModalSendOtp = (): void => {
    setShowConfirmModal(false);
    setEditingMobile(false);
    setIsMobileSaved(true);

    setOtp(createEmptyOtp());
    setTimer(RESEND_SECONDS);

    setError("");
    setMessage(
      `OTP sent to ${INDIA_COUNTRY_CODE} ${mobile}. (OTP service is not connected yet.)`
    );

    window.setTimeout((): void => {
      inputRefs.current[0]?.focus();
    }, 0);
  };

  // ==========================================
  // OTP CHANGE (ALLOWS LETTERS, NUMBERS & SYMBOLS)
  // ==========================================

  const handleOtpChange = (
    index: number,
    value: string
  ): void => {
    const char: string = value.replace(/\s/g, "").slice(-1);

    const updatedOtp: OtpDigits = [...otp];

    updatedOtp[index] = char;

    setOtp(updatedOtp);
    setError("");
    setMessage("");

    if (char && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // ==========================================
  // OTP KEYBOARD (SUPPORTS ENTER TO VERIFY)
  // ==========================================

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!otpErrorModal && isMobileSaved) {
        handleVerify();
      }
      return;
    }

    if (event.key === "Backspace") {
      const updatedOtp: OtpDigits = [...otp];

      if (updatedOtp[index]) {
        updatedOtp[index] = "";
      } else if (index > 0) {
        updatedOtp[index - 1] = "";
        inputRefs.current[index - 1]?.focus();
      }

      setOtp(updatedOtp);
      setError("");
      setMessage("");

      event.preventDefault();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  // ==========================================
  // OTP PASTE (ALLOWS ANY NON-WHITESPACE CHARACTERS)
  // ==========================================

  const handleOtpPaste = (
    event: ClipboardEvent<HTMLInputElement>
  ): void => {
    event.preventDefault();

    const pastedChars: string = event.clipboardData
      .getData("text")
      .replace(/\s/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedChars) return;

    const updatedOtp: OtpDigits = createEmptyOtp();

    pastedChars.split("").forEach(
      (char: string, index: number): void => {
        updatedOtp[index] = char;
      }
    );

    setOtp(updatedOtp);
    setError("");
    setMessage("");

    inputRefs.current[
      Math.min(pastedChars.length, OTP_LENGTH - 1)
    ]?.focus();
  };

  // ==========================================
  // VERIFY OTP (STRICT 6-DIGIT NUMERIC CHECK)
  // ==========================================

  const handleVerify = (): void => {
    setMessage("");

    if (!isMobileSaved || editingMobile) {
      setError("Please save your mobile number first.");
      return;
    }

    if (!isMobileValid(mobile)) {
      setError("Please enter a valid mobile number.");
      return;
    }

    const enteredOtp: string = otp.join("");

    if (!/^\d{6}$/.test(enteredOtp)) {
      setError("");
      setOtpErrorModal(
        "Invalid OTP format. Letters and special symbols are not allowed—please enter a valid 6-digit numeric OTP to continue."
      );
      return;
    }

    setError("");

    setMessage(
      "OTP format accepted. Backend verification is not connected yet."
    );
  };

  // ==========================================
  // RESEND OTP
  // ==========================================

  const handleResend = (): void => {
    if (!isMobileSaved || editingMobile) {
      setError("Please save your mobile number first.");
      return;
    }

    if (!isMobileValid(mobile)) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setOtp(createEmptyOtp());
    setTimer(RESEND_SECONDS);

    setError("");

    setMessage(
      "Resend requested. Connect your backend API to send an OTP."
    );

    inputRefs.current[0]?.focus();
  };

  // ==========================================
  // EMAIL LOGIN
  // ==========================================

  const handleEmailLogin = (
    event: FormEvent<HTMLFormElement>
  ): void => {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");

    setMessage(
      "Email authentication is not connected yet."
    );
  };

  // ==========================================
  // SWITCH LOGIN METHOD
  // ==========================================

  const switchLoginMethod = (
    method: LoginMethod
  ): void => {
    setLoginMethod(method);
    setError("");
    setMessage("");
  };

  // ==========================================
  // JSX
  // ==========================================

  return (
    <section className="relative w-full min-w-0 flex-1 rounded-r-xl bg-white px-4 py-7 lg:px-5">
      {/* CONFIRM MOBILE NUMBER POPUP MODAL */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-mobile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-[360px] rounded-xl border border-gray-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#09296B]">
                  <Smartphone size={16} />
                </div>
                <h3
                  id="confirm-mobile-title"
                  className="text-[15px] font-bold text-gray-900"
                >
                  Confirm Mobile Number
                </h3>
              </div>

              <button
                type="button"
                onClick={handleConfirmModalEdit}
                aria-label="Close confirmation dialog"
                className="rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-gray-600">
              We will send a 6-digit verification code to this registered mobile number:
            </p>

            <div className="mt-3 rounded-lg border border-blue-100 bg-[#F4F7FF] px-3.5 py-2.5 text-center">
              <span className="text-[16px] font-bold tracking-wide text-[#09296B]">
                🇮🇳 {INDIA_COUNTRY_CODE} {mobile}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleConfirmModalEdit}
                className="flex h-[38px] items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white text-[12px] font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                autoFocus
                onClick={handleConfirmModalSendOtp}
                className="flex h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#09296B] text-[12px] font-semibold text-white transition hover:bg-[#123D89]"
              >
                <Send size={13} />
                Send OTP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INVALID OTP POPUP MODAL */}
      {otpErrorModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="invalid-otp-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-[360px] rounded-xl border border-red-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle size={17} />
                </div>
                <h3
                  id="invalid-otp-title"
                  className="text-[15px] font-bold text-gray-900"
                >
                  Invalid 6-Digit OTP
                </h3>
              </div>

              <button
                type="button"
                onClick={(): void => {
                  setOtpErrorModal("");
                  inputRefs.current[0]?.focus();
                }}
                aria-label="Close error dialog"
                className="rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-gray-600">
              {otpErrorModal}
            </p>

            <button
              type="button"
              autoFocus
              onClick={(): void => {
                setOtpErrorModal("");
                inputRefs.current[0]?.focus();
              }}
              className="mt-5 flex h-[38px] w-full items-center justify-center rounded-lg bg-[#09296B] text-[12px] font-semibold text-white transition hover:bg-[#123D89]"
            >
              Re-enter Valid OTP
            </button>
          </div>
        </div>
      )}

      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[23px] font-bold tracking-tight text-gray-900">
            Welcome back
          </h2>

          <p className="mt-1 text-[11px] text-gray-600">
            Login to continue to Bharat Commerce & Pay
          </p>
        </div>

        <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[9px] font-medium text-[#09296B]">
          Portal: Staff/Admin
        </span>
      </div>

      {/* LOGIN TABS */}

      <div className="mt-5 flex border-b border-gray-200">
        <button
          type="button"
          onClick={(): void =>
            switchLoginMethod("mobile")
          }
          className={`flex w-1/2 items-center justify-center gap-2 border-b-2 pb-3 text-[12px] ${
            loginMethod === "mobile"
              ? "border-[#09296B] font-semibold text-[#09296B]"
              : "border-transparent text-gray-500"
          }`}
        >
          <Smartphone size={14} />
          Mobile OTP
        </button>

        <button
          type="button"
          onClick={(): void =>
            switchLoginMethod("email")
          }
          className={`flex w-1/2 items-center justify-center gap-2 border-b-2 pb-3 text-[12px] ${
            loginMethod === "email"
              ? "border-[#09296B] font-semibold text-[#09296B]"
              : "border-transparent text-gray-500"
          }`}
        >
          <Mail size={14} />
          Email & Password
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3"
        >
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <p className="text-[11px] text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* INFORMATION MESSAGE */}

      {message && (
        <div
          role="status"
          className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-[11px] text-green-800"
        >
          {message}
        </div>
      )}

      {/* MOBILE LOGIN */}

      {loginMethod === "mobile" ? (
        <div>
          {/* REGISTERED MOBILE NUMBER */}

          <div className="mt-5">
            <label
              htmlFor="mobile-number"
              className="mb-2 block text-[14px] font-medium text-[#454654]"
            >
              Registered Mobile Number
            </label>

            {/* SINGLE BORDER MOBILE CONTAINER */}

            <div className="bharat-mobile-container">
              {/* FIXED INDIA COUNTRY CODE */}

              <div className="bharat-mobile-country">
                <span
                  className="bharat-mobile-flag"
                  role="img"
                  aria-label="India"
                >
                  🇮🇳
                </span>

                <span className="bharat-mobile-code">
                  +91
                </span>
              </div>

              {/* MOBILE NUMBER INPUT */}

              <input
                ref={mobileInputRef}
                id="mobile-number"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                autoFocus
                maxLength={MOBILE_LENGTH}
                value={mobile}
                onChange={handleMobileChange}
                onKeyDown={(
                  event: KeyboardEvent<HTMLInputElement>
                ): void => {
                  if (event.key === "Enter" && editingMobile) {
                    event.preventDefault();
                    handleMobileEdit();
                  }
                }}
                readOnly={!editingMobile}
                placeholder="Enter mobile number"
                aria-label="Registered mobile number"
                className="bharat-mobile-input"
              />

              {/* SAVE / CHANGE INSIDE INPUT */}

              <button
                type="button"
                onClick={handleMobileEdit}
                className="bharat-mobile-action"
              >
                <CheckCircle2
                  className="bharat-mobile-action-icon"
                  strokeWidth={2}
                />

                <span>
                  {editingMobile ? "Save" : "Change"}
                </span>
              </button>
            </div>

          </div>

          {/* OTP SECTION */}

          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="otp-digit-0"
                className="text-[11px] font-medium text-gray-700"
              >
                Enter 6-Digit OTP
              </label>

              <div className="flex items-center gap-1 text-[10px] text-gray-500">
                <Clock3 size={12} />

                {!isMobileSaved ? (
                  <span>
                    Save mobile number first
                  </span>
                ) : timer > 0 ? (
                  <span>
                    Resend OTP in{" "}
                    <strong className="text-[#09296B]">
                      00:{String(timer).padStart(2, "0")}
                    </strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-semibold text-[#09296B] underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </div>

            {/* SIX OTP BOXES */}

            <div className="grid grid-cols-6 gap-2">
              {otp.map(
                (digit: string, index: number) => (
                  <input
                    key={index}
                    id={`otp-digit-${index}`}
                    ref={(element: InputReference): void => {
                      inputRefs.current[index] = element;
                    }}
                    type="text"
                    autoComplete={
                      index === 0
                        ? "one-time-code"
                        : "off"
                    }
                    aria-label={`OTP character ${index + 1}`}
                    maxLength={1}
                    value={digit}
                    disabled={!isMobileSaved}
                    onChange={(
                      event: ChangeEvent<HTMLInputElement>
                    ): void => {
                      handleOtpChange(
                        index,
                        event.target.value
                      );
                    }}
                    onKeyDown={(
                      event: KeyboardEvent<HTMLInputElement>
                    ): void => {
                      handleKeyDown(index, event);
                    }}
                    onPaste={handleOtpPaste}
                    className="bharat-otp-input h-[40px] w-full min-w-0 rounded-md border border-gray-300 text-center text-[14px] font-semibold text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
                  />
                )
              )}
            </div>
          </div>

          {/* VERIFY BUTTON */}

          <button
            type="button"
            onClick={handleVerify}
            disabled={!isMobileSaved}
            className="mt-4 flex h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#09296B] text-[12px] font-semibold text-white transition hover:bg-[#123D89] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LockKeyhole size={14} />
            Verify & Login
          </button>
        </div>
      ) : (
        /* EMAIL LOGIN */

        <form
          onSubmit={handleEmailLogin}
          className="mt-5 space-y-4"
        >
          {/* EMAIL */}

          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-[11px] font-medium text-gray-700"
            >
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              required
              autoFocus
              autoComplete="email"
              value={email}
              onChange={(
                event: ChangeEvent<HTMLInputElement>
              ): void => {
                setEmail(event.target.value);
              }}
              placeholder="Enter your email"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#09296B]"
            />
          </div>

          {/* PASSWORD */}

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-[11px] font-medium text-gray-700"
            >
              Password
            </label>

            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(
                event: ChangeEvent<HTMLInputElement>
              ): void => {
                setPassword(event.target.value);
              }}
              placeholder="Enter your password"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#09296B]"
            />
          </div>

          {/* SIGN IN */}

          <button
            type="submit"
            className="flex h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#09296B] text-[12px] font-semibold text-white hover:bg-[#123D89]"
          >
            <LockKeyhole size={14} />
            Sign In
          </button>
        </form>
      )}

      {/* DIVIDER */}

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />

        <span className="text-[10px] text-gray-500">
          or continue with
        </span>

        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* SOCIAL LOGIN */}

      <div className="grid grid-cols-2 gap-3">
        {/* GOOGLE */}

        <button
          type="button"
          onClick={(): void => {
            setError("");
            setMessage(
              "Google authentication is not connected yet."
            );
          }}
          className="flex h-[42px] items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white text-[12px] font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gray-50 hover:shadow-md"
        >
          <FcGoogle size={22} />
          <span>Google</span>
        </button>

        {/* APPLE */}

        <button
          type="button"
          onClick={(): void => {
            setError("");
            setMessage(
              "Apple authentication is not connected yet."
            );
          }}
          className="flex h-[42px] items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white text-[12px] font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gray-50 hover:shadow-md"
        >
          <FaApple
            size={23}
            className="text-black"
          />
          <span>Apple</span>
        </button>
      </div>

      {/* CREATE ACCOUNT */}

      <div className="mt-4 border-t border-gray-200 pt-5 text-center">
        <p className="text-[11px] text-gray-600">
          New here?{" "}
          <a
            href="#signup"
            className="font-semibold text-[#09296B] hover:underline"
          >
            Create account
          </a>
        </p>
      </div>

      {/* SECURITY INFORMATION */}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[9px] text-gray-500">
        <span className="flex items-center gap-1">
          <LockKeyhole
            size={10}
            className="text-green-700"
          />
          RBI Certified Security
        </span>

        <span>•</span>

        <span className="flex items-center gap-1">
          <ShieldCheck
            size={10}
            className="text-green-700"
          />
          NPCI PPI Standard v2
        </span>

        <span>•</span>

        <span>No Hidden Charges</span>
      </div>
    </section>
  );
}

export default LoginForm;