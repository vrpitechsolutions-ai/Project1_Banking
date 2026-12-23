import React, { useEffect, useRef, useState } from 'react';
import {
  Smartphone,
  Mail,
  User,
  Lock,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  X,
  Eye,
  EyeOff,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

interface SignUpFormProps {
  onSwitchToSignIn: () => void;
  onSocialAuth: (provider: 'google' | 'apple') => void;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({
  onSwitchToSignIn,
  onSocialAuth,
}) => {
  const [activeTab, setActiveTab] = useState<'mobile' | 'email'>('mobile');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Confirm modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // 6-box OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [sentDestination, setSentDestination] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [otpErrorModal, setOtpErrorModal] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  // Registering loading popup state
  const [isRegistering, setIsRegistering] = useState(false);
  const [dotCount, setDotCount] = useState(1);

  // Refs for inputs
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const confirmPasswordInputRef = useRef<HTMLInputElement>(null);

  // Refs for modal buttons (focus trap)
  const editBtnRef = useRef<HTMLButtonElement>(null);
  const sendOtpBtnRef = useRef<HTMLButtonElement>(null);

  // Refs for 6 OTP boxes
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password rule checks
  const passwordRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const isPasswordStrong =
    passwordRules.length &&
    passwordRules.upper &&
    passwordRules.lower &&
    passwordRules.number &&
    passwordRules.special;

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  // Focus Send OTP button automatically when modal opens
  useEffect(() => {
    if (showConfirmModal) {
      setTimeout(() => sendOtpBtnRef.current?.focus(), 0);
    }
  }, [showConfirmModal]);

  // Animate Registering. -> .. -> ... while popup is open
  useEffect(() => {
    if (!isRegistering) return;

    const interval = window.setInterval(() => {
      setDotCount((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 350);

    return () => window.clearInterval(interval);
  }, [isRegistering]);

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobile(digits);
    setError('');
  };

  const isValidMobile = () => {
    const phone = parsePhoneNumberFromString(`+91${mobile}`, 'IN');
    return Boolean(phone && phone.isValid() && mobile.length === 10);
  };

  const isValidEmail = () => {
    return email.trim().length > 0 && email.includes('@') && email.includes('.');
  };

  // Block copy, cut, paste, and right-click on password fields
  const blockPasswordCopyPaste = (
    e: React.ClipboardEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>
  ) => {
    e.preventDefault();
  };

  // Enter / button submit: validate and open Confirm Modal
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setOtpError('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!agreed) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    if (activeTab === 'mobile') {
      if (!isValidMobile()) {
        setError('Please enter a valid 10-digit Indian mobile number.');
        mobileInputRef.current?.focus();
        return;
      }
      setShowConfirmModal(true);
    } else {
      if (!isValidEmail()) {
        setError('Please enter a valid email address.');
        emailInputRef.current?.focus();
        return;
      }
      if (!isPasswordStrong) {
        setError(
          'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special symbol.'
        );
        passwordInputRef.current?.focus();
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter the same password.');
        confirmPasswordInputRef.current?.focus();
        return;
      }
      setShowConfirmModal(true);
    }
  };

  // Send OTP
  const handleConfirmSendOtp = () => {
    const dest = activeTab === 'mobile' ? `+91 ${mobile}` : email.trim();

    setShowConfirmModal(false);
    setSentDestination(dest);
    setOtpSent(true);
    setIsVerified(false);
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setOtpErrorModal('');
    setSuccessMsg(`6-digit OTP sent to ${dest}.`);

    setTimeout(() => otpRefs.current[0]?.focus(), 50);
  };

  // Edit button inside popup
  const handleEditDetails = () => {
    setShowConfirmModal(false);
    setTimeout(() => {
      if (activeTab === 'mobile') {
        mobileInputRef.current?.focus();
      } else {
        emailInputRef.current?.focus();
      }
    }, 0);
  };

  // Trap Tab strictly between Edit and Send OTP inside the modal
  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (document.activeElement === editBtnRef.current) {
        sendOtpBtnRef.current?.focus();
      } else {
        editBtnRef.current?.focus();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleEditDetails();
    }
  };

  // OTP box typing (allows letters, numbers & special symbols)
  const handleOtpChange = (index: number, value: string) => {
    const char = value.replace(/\s/g, '').slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = char;
    setOtp(nextOtp);
    setOtpError('');

    if (char && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!isRegistering && !otpErrorModal) {
        handleVerifyOtp();
      }
    }
  };

  // OTP paste (allows any non-whitespace characters)
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\s/g, '')
      .slice(0, 6);
    if (!pasted) return;
    const nextOtp = ['', '', '', '', '', ''];
    pasted.split('').forEach((char, idx) => {
      nextOtp[idx] = char;
    });
    setOtp(nextOtp);
    setOtpError('');
    const focusIndex = Math.min(pasted.length, 5);
    otpRefs.current[focusIndex]?.focus();
  };

  // Strict 6-digit numeric check on verification
  const handleVerifyOtp = () => {
    const code = otp.join('');
    if (!/^\d{6}$/.test(code)) {
      setOtpError('');
      setOtpErrorModal(
        'Invalid OTP format. Letters and special symbols are not allowed—please enter a valid 6-digit numeric OTP to continue.'
      );
      return;
    }

    setOtpError('');
    setOtpErrorModal('');
    setDotCount(1);
    setIsRegistering(true);

    // Simulate registration completion after 2.5 seconds
    window.setTimeout(() => {
      setIsRegistering(false);
      setIsVerified(true);
      setSuccessMsg(`Account verified successfully via ${sentDestination}!`);
    }, 2500);
  };

  const resetTabState = (tab: 'mobile' | 'email') => {
    setActiveTab(tab);
    setError('');
    setSuccessMsg('');
    setOtpSent(false);
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setOtpErrorModal('');
    setIsVerified(false);
    setIsRegistering(false);
  };

  return (
    <div className="relative w-full min-w-0 h-full bg-white p-5 sm:p-6 flex flex-col justify-between">
      <div>
        {/* Header — matched to Welcome back */}
        <div className="mb-3.5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[22px] font-bold tracking-tight text-slate-900">
              Create your account
            </h2>
            <span className="shrink-0 whitespace-nowrap rounded-lg bg-[#eef4ff] px-3 py-1.5 text-[11px] font-semibold text-[#09296b]">
              Portal: Customer/User
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
            Get started with Bharat Commerce & Pay in minutes
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 mb-3.5">
          <button
            type="button"
            onClick={() => resetTabState('mobile')}
            className={`flex items-center justify-center gap-2 pb-2 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
              activeTab === 'mobile'
                ? 'border-[#09296b] text-[#09296b]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            Mobile Sign Up
          </button>
          <button
            type="button"
            onClick={() => resetTabState('email')}
            className={`flex items-center justify-center gap-2 pb-2 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
              activeTab === 'email'
                ? 'border-[#09296b] text-[#09296b]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Mail className="w-4 h-4" />
            Email Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError('');
                }}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/15"
              />
            </div>
          </div>

          {activeTab === 'mobile' ? (
            /* Mobile Number */
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Mobile Number
              </label>
              <div className="flex items-center rounded-lg border border-slate-300 overflow-hidden focus-within:border-[#09296b] focus-within:ring-2 focus-within:ring-[#09296b]/15">
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2 border-r border-slate-200 text-xs font-semibold text-slate-700 select-none">
                  <span>IN</span>
                  <span>+91</span>
                </div>
                <input
                  ref={mobileInputRef}
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={handleMobileChange}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <>
              {/* Email Address */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your email address"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/15"
                />
              </div>

              {/* Create Password + Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Create Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      ref={passwordInputRef}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      onCopy={blockPasswordCopyPaste}
                      onCut={blockPasswordCopyPaste}
                      onPaste={blockPasswordCopyPaste}
                      onContextMenu={blockPasswordCopyPaste}
                      placeholder="Enter password"
                      className="w-full rounded-lg border border-slate-300 pl-3 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/15"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      ref={confirmPasswordInputRef}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError('');
                      }}
                      onCopy={blockPasswordCopyPaste}
                      onCut={blockPasswordCopyPaste}
                      onPaste={blockPasswordCopyPaste}
                      onContextMenu={blockPasswordCopyPaste}
                      placeholder="Re-enter password"
                      className={`w-full rounded-lg border pl-3 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        confirmPassword.length > 0 && !passwordsMatch
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                          : passwordsMatch
                          ? 'border-emerald-500 focus:border-emerald-600 focus:ring-emerald-500/15'
                          : 'border-slate-300 focus:border-[#09296b] focus:ring-[#09296b]/15'
                      }`}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Checklist */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px]">
                {[
                  { label: '8+ characters', ok: passwordRules.length },
                  { label: 'Uppercase (A-Z)', ok: passwordRules.upper },
                  { label: 'Lowercase (a-z)', ok: passwordRules.lower },
                  { label: 'Number (0-9)', ok: passwordRules.number },
                  { label: 'Special symbol', ok: passwordRules.special },
                  { label: 'Passwords match', ok: passwordsMatch },
                ].map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 ${
                      rule.ok ? 'text-emerald-700 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <Check
                      className={`w-3 h-3 shrink-0 ${
                        rule.ok ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    {rule.label}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Terms Checkbox */}
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-[#09296b]"
            />
            <span>
              I agree to the{' '}
              <a
                href="#terms"
                className="font-semibold text-[#09296b] hover:underline"
              >
                Terms of Service & Privacy Policy
              </a>
            </span>
          </label>

          {/* Error / Success feedback */}
          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
              {successMsg}
            </p>
          )}

          {/* Primary Button */}
          {!otpSent && (
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#09296b] hover:bg-[#082B73] text-white font-semibold text-sm py-2.5 transition-colors shadow-sm cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              Generate OTP
            </button>
          )}
        </form>

        {/* 6-Box OTP Section */}
        {otpSent && !isVerified && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">
                Enter 6-Digit OTP
              </p>
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="text-xs font-semibold text-[#09296b] hover:underline cursor-pointer"
              >
                Resend / Change
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2">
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
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white text-center text-base font-bold text-slate-900 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/20"
                />
              ))}
            </div>

            {otpError && <p className="text-xs text-red-600">{otpError}</p>}

            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isRegistering}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#09296b] hover:bg-[#082B73] text-white font-semibold text-sm py-2.5 transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Lock className="w-4 h-4" />
              {isRegistering
                ? `Registering${'.'.repeat(dotCount)}`
                : 'Verify OTP & Create Account'}
            </button>
          </div>
        )}

        {/* Divider */}
        <div className="flex items-center gap-3 my-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-400">or continue with</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSocialAuth('google')}
            className="flex items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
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
            Google
          </button>

          <button
            type="button"
            onClick={() => onSocialAuth('apple')}
            className="flex items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg
              className="h-4 w-4 shrink-0 fill-black"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            Apple
          </button>
        </div>
      </div>

      {/* Footer Switch Link + Compliance */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 text-center space-y-1.5">
        <p className="text-xs text-slate-600">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="font-semibold text-[#09296b] hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            RBI Certified Security
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
            NPCI PPI Standard v2
          </span>
          <span className="inline-flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
            No Hidden Charges
          </span>
        </div>
      </div>

      {/* Confirm OTP Modal (Tab trapped strictly between Edit & Send OTP) */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
          onKeyDown={handleModalKeyDown}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-otp-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-200"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <h3
                id="confirm-otp-title"
                className="text-lg font-bold text-slate-900"
              >
                {activeTab === 'mobile'
                  ? 'Confirm Mobile Number'
                  : 'Confirm Email Address'}
              </h3>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-5">
              We will send a 6-digit OTP to{' '}
              <span className="font-semibold text-[#09296b]">
                {activeTab === 'mobile' ? `+91 ${mobile}` : email.trim()}
              </span>
              . Is this correct?
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                ref={editBtnRef}
                type="button"
                onClick={handleEditDetails}
                className="rounded-lg border border-[#09296b] py-2.5 text-sm font-semibold text-[#09296b] hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-[#09296b]/40 transition-colors cursor-pointer"
              >
                Edit
              </button>
              <button
                ref={sendOtpBtnRef}
                type="button"
                onClick={handleConfirmSendOtp}
                className="rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white hover:bg-[#082B73] focus:outline-none focus:ring-2 focus:ring-[#09296b]/50 transition-colors cursor-pointer"
              >
                Send OTP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invalid OTP Popup Modal */}
      {otpErrorModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="signup-invalid-otp-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-[360px] rounded-xl border border-red-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle size={17} />
                </div>
                <h3
                  id="signup-invalid-otp-title"
                  className="text-[15px] font-bold text-slate-900"
                >
                  Invalid 6-Digit OTP
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOtpErrorModal('');
                  otpRefs.current[0]?.focus();
                }}
                aria-label="Close error dialog"
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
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
                setOtpErrorModal('');
                otpRefs.current[0]?.focus();
              }}
              className="mt-5 flex h-[38px] w-full items-center justify-center rounded-lg bg-[#09296b] text-xs font-semibold text-white transition hover:bg-[#082B73] cursor-pointer"
            >
              Re-enter Valid OTP
            </button>
          </div>
        </div>
      )}

      {/* Registering Loading Popup */}
      {isRegistering && (
        <div
          role="dialog"
          aria-modal="true"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-[1px]"
        >
          <div className="flex w-full max-w-xs flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#09296b]">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Registering{'.'.repeat(dotCount)}
            </h3>

            <p className="mt-1.5 text-xs text-slate-500">
              Please wait while we verify your OTP and set up your account.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};