import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import InfoPanel from "../components/InfoPanel";
import { SignUpForm } from "../components/SignUpForm";
 
type SignUpScreenProps = {
  onSwitchToSignIn: () => void;
};
 
function SignUpScreen({ onSwitchToSignIn }: SignUpScreenProps) {
  const [socialProvider, setSocialProvider] = useState<
    "google" | "apple" | null
  >(null);
  const [socialEmail, setSocialEmail] = useState("");
  const [socialError, setSocialError] = useState("");
  const [socialDone, setSocialDone] = useState(false);
 
  const handleOpenSocial = (provider: "google" | "apple") => {
    setSocialProvider(provider);
    setSocialEmail("");
    setSocialError("");
    setSocialDone(false);
  };
 
  const handleSocialContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialError("");
    const providerName = socialProvider === "google" ? "Google" : "Apple";
 
    if (!socialEmail.trim() || !socialEmail.includes("@")) {
      setSocialError(`Please enter a valid ${providerName} email address.`);
      return;
    }
 
    setSocialDone(true);
    window.setTimeout(() => {
      console.log(`Authenticated via ${socialProvider}:`, socialEmail.trim());
      setSocialProvider(null);
    }, 800);
  };
 
  if (socialProvider) {
    const isGoogle = socialProvider === "google";
    const providerName = isGoogle ? "Google" : "Apple";
 
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <button
            type="button"
            onClick={() => setSocialProvider(null)}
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
              Quick sign in or sign up for Bharat Commerce & Pay
            </p>
          </div>
 
          {socialDone ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              <p className="text-sm font-semibold text-emerald-800">
                Connected with {providerName}!
              </p>
              <p className="text-xs text-emerald-700">{socialEmail}</p>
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#09296b] focus:outline-none focus:ring-2 focus:ring-[#09296b]/15"
                />
              </div>
 
              {socialError && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                  {socialError}
                </p>
              )}
 
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#09296b] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#082B73]"
              >
                Sign Up / Log In with {providerName}
              </button>
            </form>
          )}
 
          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
            Protected by Bharat Commerce & Pay OAuth 2.0
          </div>
        </div>
      </main>
    );
  }
 
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex w-full max-w-[800px] flex-col overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0_20px_50px_-12px_rgba(9,41,107,0.12)] lg:flex-row">
        <div className="flex w-full shrink-0 bg-[#09296b] lg:w-[44%] [&>*]:w-full [&>*]:h-full [&>*]:rounded-none">
          <InfoPanel />
        </div>
 
        <div className="flex w-full min-w-0 flex-1 bg-white lg:w-[56%] [&>*]:w-full [&>*]:h-full">
          <SignUpForm
            onSwitchToSignIn={onSwitchToSignIn}
            onSocialAuth={handleOpenSocial}
          />
        </div>
      </div>
    </main>
  );
}
 
export default SignUpScreen;
 