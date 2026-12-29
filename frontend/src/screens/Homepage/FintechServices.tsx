import { useEffect, useState } from "react";
import type { ComponentType, FormEvent } from "react";
import {
  ArrowRight,
  CreditCard,
  Landmark,
  QrCode,
  Receipt,
  Send,
  ShieldPlus,
  Smartphone,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";

interface FintechServicesProps {
  walletBalance: number;
  onDebitWallet: (amount: number, reason: string) => void;
  onNotify: (message: string) => void;
}

type ServiceId =
  | "send-money"
  | "scan-qr"
  | "utility-bills"
  | "instant-loans"
  | "fixed-deposit"
  | "insurance"
  | "mutual-funds";

interface ServiceItem {
  id: ServiceId;
  title: string;
  subtitle: string;
  subtitleClass?: string;
  icon: ComponentType<{ className?: string }>;
  accent: string;
}

const FINTECH_SERVICES: ServiceItem[] = [
  {
    id: "send-money",
    title: "Send Money (UPI)",
    subtitle: "To Contact or UPI ID",
    icon: Smartphone,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "scan-qr",
    title: "Scan Any QR",
    subtitle: "Instant Merchant Pay",
    icon: QrCode,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "utility-bills",
    title: "Utility Bills",
    subtitle: "Electricity, Fastag, Gas",
    icon: Receipt,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "instant-loans",
    title: "Instant Loans",
    subtitle: "Up to ₹5 Lakhs",
    icon: CreditCard,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "fixed-deposit",
    title: "Fixed Deposit",
    subtitle: "Up to 8.5% p.a.",
    subtitleClass: "font-medium text-[#15803D]",
    icon: Landmark,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "insurance",
    title: "Insurance",
    subtitle: "Health & Life from ₹49",
    icon: ShieldPlus,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
  {
    id: "mutual-funds",
    title: "Mutual Funds",
    subtitle: "Start SIP at ₹100",
    icon: TrendingUp,
    accent: "bg-[#EEF3FB] text-[#0B2562]",
  },
];

const BILL_CATEGORIES = ["Electricity", "FASTag", "Gas", "Broadband"];

const INSURANCE_PLANS = [
  {
    name: "Health Protect",
    detail: "Plans starting from ₹49/month (demo) with cashless cover",
  },
  {
    name: "Term Life Cover",
    detail: "Pure life protection plans starting from ₹49 (demo)",
  },
  {
    name: "Motor & Two-Wheeler",
    detail: "Comprehensive accident & theft cover across India",
  },
];

export default function FintechServices({
  walletBalance,
  onDebitWallet,
  onNotify,
}: FintechServicesProps) {
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const [modalError, setModalError] = useState("");

  // Send Money state
  const [upiRecipient, setUpiRecipient] = useState("");
  const [sendAmount, setSendAmount] = useState("");

  // Utility Bills state
  const [billType, setBillType] = useState("Electricity");
  const [consumerNumber, setConsumerNumber] = useState("");
  const [billAmount, setBillAmount] = useState("850");

  // Fixed Deposit estimator state (8.5% p.a. quarterly compounding, indicative)
  const [fdPrincipal, setFdPrincipal] = useState("50000");
  const [fdYears, setFdYears] = useState(1);

  // Mutual Funds SIP estimator state (12% p.a. illustrative return)
  const [sipMonthly, setSipMonthly] = useState("500");
  const [sipYears, setSipYears] = useState(5);

  useEffect(() => {
    if (!activeService) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveService(null);
        setModalError("");
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeService]);

  function openService(id: ServiceId) {
    setModalError("");
    setActiveService(id);
  }

  function closeModal() {
    setActiveService(null);
    setModalError("");
  }

  function handleSendMoneySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const recipient = upiRecipient.trim();
    const amount = Number(sendAmount);

    const isValidMobile = /^[6-9]\d{9}$/.test(recipient);
    const isValidUpi = /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(recipient);

    if (!isValidMobile && !isValidUpi) {
      setModalError(
        "Enter a valid 10-digit Indian mobile or UPI ID (name@upi)."
      );
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setModalError("Enter an amount greater than ₹0.");
      return;
    }
    if (amount > walletBalance) {
      setModalError("Insufficient Bharat Pay Wallet balance.");
      return;
    }

    onDebitWallet(
      amount,
      `Sent ₹${amount.toLocaleString("en-IN")} to ${recipient} (UI demo)`
    );
    setUpiRecipient("");
    setSendAmount("");
    closeModal();
  }

  function handlePayBillSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedConsumer = consumerNumber.trim();
    const amount = Number(billAmount);

    if (cleanedConsumer.length < 4) {
      setModalError("Enter a valid consumer or vehicle number.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
      setModalError("Enter a bill amount between ₹1 and ₹1,00,000.");
      return;
    }
    if (amount > walletBalance) {
      setModalError("Insufficient Bharat Pay Wallet balance.");
      return;
    }

    onDebitWallet(
      amount,
      `Paid ₹${amount.toLocaleString("en-IN")} for ${billType} (${cleanedConsumer})`
    );
    setConsumerNumber("");
    closeModal();
  }

  // Indicative FD maturity (quarterly compounding at 8.5% p.a.)
  const fdPrincipalValue = Math.max(0, Number(fdPrincipal) || 0);
  const fdMaturity =
    fdPrincipalValue * Math.pow(1 + 0.085 / 4, 4 * fdYears);

  // Indicative SIP corpus (monthly compounding at 12% p.a. illustrative)
  const sipMonthlyValue = Math.max(0, Number(sipMonthly) || 0);
  const sipRate = 0.12 / 12;
  const sipMonths = sipYears * 12;
  const sipCorpus =
    sipMonthlyValue *
    ((Math.pow(1 + sipRate, sipMonths) - 1) / sipRate) *
    (1 + sipRate);

  return (
    <section
      id="fintech-services"
      aria-label="Instant Fintech Services and UPI"
      className="w-full scroll-mt-24"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-[14px] font-bold text-[#0F172A] sm:text-[15px]">
          <Zap className="h-4 w-4 shrink-0 text-[#0B2562]" />
          <span>Instant Fintech Services &amp; UPI</span>
        </h2>
        <span className="text-[11px] font-medium text-[#64748B]">
          Governed by RBI &amp; NPCI
        </span>
      </div>

      {/* 2 cols on mobile (7th spans full width), 4 on tablet, 7 in 1 row from lg (1024px+) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7 lg:gap-2.5 xl:gap-3">
        {FINTECH_SERVICES.map((service, index) => {
          const Icon = service.icon;
          const isLastItem = index === FINTECH_SERVICES.length - 1;
          return (
            <button
              key={service.id}
              type="button"
              onClick={() => openService(service.id)}
              className={`group flex min-h-[108px] cursor-pointer flex-col items-center justify-center rounded-[14px] border border-[#DCE2EC] bg-white px-2 py-3.5 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-[#0B2562]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2562]/40 xl:min-h-[112px] xl:px-2.5 xl:py-4 ${
                isLastItem ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <span
                className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl transition-transform group-hover:scale-105 xl:h-10 xl:w-10 ${service.accent}`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[11.5px] font-semibold leading-tight text-[#0F172A] xl:text-[12px]">
                {service.title}
              </span>
              <span
                className={`mt-1 text-[10px] leading-snug xl:text-[10.5px] ${
                  service.subtitleClass ?? "text-[#64748B]"
                }`}
              >
                {service.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Send Money (UPI) Modal */}
      {activeService === "send-money" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Send Money via UPI"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <form
            onSubmit={handleSendMoneySubmit}
            className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Send Money (UPI)
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Wallet available:{" "}
              <strong>
                ₹
                {walletBalance.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </strong>
            </p>
            <label
              htmlFor="upi-recipient"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Mobile Number or UPI ID
            </label>
            <input
              id="upi-recipient"
              type="text"
              autoFocus
              value={upiRecipient}
              onChange={(event) => {
                setUpiRecipient(event.target.value);
                setModalError("");
              }}
              placeholder="name@upi or 9876543210"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <label
              htmlFor="upi-amount"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Amount (INR)
            </label>
            <input
              id="upi-amount"
              type="number"
              inputMode="decimal"
              min={1}
              step="0.01"
              value={sendAmount}
              onChange={(event) => {
                setSendAmount(event.target.value);
                setModalError("");
              }}
              placeholder="500"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <div className="mt-2.5 flex gap-2">
              {["100", "500", "1000"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setSendAmount(preset);
                    setModalError("");
                  }}
                  className="flex-1 cursor-pointer rounded-md border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                >
                  ₹{preset}
                </button>
              ))}
            </div>
            {modalError && (
              <p className="mt-2 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                {modalError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              <Send className="h-4 w-4" />
              <span>Pay Now</span>
            </button>
          </form>
        </div>
      )}

      {/* Scan Any QR Modal */}
      {activeService === "scan-qr" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scan Any QR"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Scan any UPI / Bharat QR
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex h-44 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#0B2562]/40 bg-[#F8FAFC] text-center">
              <QrCode className="h-14 w-14 text-[#0B2562]" />
              <p className="mt-2 text-xs text-[#64748B]">
                Camera scanner connects here
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Utility Bills Modal */}
      {activeService === "utility-bills" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Utility Bills"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <form
            onSubmit={handlePayBillSubmit}
            className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Utility Bills (BBPS)
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {BILL_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setBillType(category);
                    setModalError("");
                  }}
                  className={`cursor-pointer rounded-md border py-1.5 text-[11px] font-semibold transition-colors ${
                    billType === category
                      ? "border-[#0B2562] bg-[#EFF6FF] text-[#0B2562]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <label
              htmlFor="bill-consumer-no"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              {billType === "FASTag" ? "Vehicle Number" : "Consumer / Account ID"}
            </label>
            <input
              id="bill-consumer-no"
              type="text"
              autoFocus
              value={consumerNumber}
              onChange={(event) => {
                setConsumerNumber(event.target.value);
                setModalError("");
              }}
              placeholder={
                billType === "FASTag" ? "TS09AB1234" : "e.g. 100234567"
              }
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <label
              htmlFor="bill-amount-inr"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Bill Amount (INR)
            </label>
            <input
              id="bill-amount-inr"
              type="number"
              inputMode="decimal"
              min={1}
              step="0.01"
              value={billAmount}
              onChange={(event) => {
                setBillAmount(event.target.value);
                setModalError("");
              }}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            {modalError && (
              <p className="mt-2 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                {modalError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              Pay {billType} Bill
            </button>
          </form>
        </div>
      )}

      {/* Instant Loans Modal */}
      {activeService === "instant-loans" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Instant Loans"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Instant Loans
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 rounded-lg border border-[#DBEAFE] bg-[#F4F7FF] p-3 text-xs text-[#1E293B]">
              <div>
                Eligible range (demo): <strong>Up to ₹5,00,000</strong>
              </div>
              <div className="mt-1 text-[#64748B]">
                Final rate, EMI, and disbursal depend on backend lender checks.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                closeModal();
                onNotify("Loan eligibility check requested (UI demo)");
              }}
              className="mt-4 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              <span>Check Eligibility</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fixed Deposit Modal */}
      {activeService === "fixed-deposit" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fixed Deposit Calculator"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Fixed Deposit Estimator
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label
              htmlFor="fd-principal"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Deposit Amount (INR)
            </label>
            <input
              id="fd-principal"
              type="number"
              inputMode="numeric"
              min={1000}
              step={1000}
              value={fdPrincipal}
              onChange={(event) => setFdPrincipal(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setFdYears(yr)}
                  className={`cursor-pointer rounded-md border py-1.5 text-xs font-semibold ${
                    fdYears === yr
                      ? "border-[#0B2562] bg-[#EFF6FF] text-[#0B2562]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                  }`}
                >
                  {yr} Yr
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-[#1E293B]">
              <div>
                Indicative maturity (8.5% p.a.):{" "}
                <strong className="text-[#15803D] tabular-nums">
                  ₹{Math.round(fdMaturity).toLocaleString("en-IN")}
                </strong>
              </div>
              <div className="mt-1 text-[10.5px] text-[#64748B]">
                Quarterly compounded illustration; rates vary by partner bank.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                closeModal();
                onNotify("FD booking flow connects in Task 3 Wealth Hub");
              }}
              className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              Continue to Open FD
            </button>
          </div>
        </div>
      )}

      {/* Insurance Modal */}
      {activeService === "insurance" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Insurance Plans"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Insurance Plans
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Health &amp; Life starting from <strong>₹49</strong> (UI preview)
            </p>
            <div className="mt-3 space-y-2">
              {INSURANCE_PLANS.map((plan) => (
                <button
                  key={plan.name}
                  type="button"
                  onClick={() => {
                    closeModal();
                    onNotify(`${plan.name} quote opened (UI demo)`);
                  }}
                  className="block w-full cursor-pointer rounded-lg border border-[#E2E8F0] p-3 text-left transition-colors hover:border-[#0B2562]/40 hover:bg-[#F8FAFC]"
                >
                  <div className="text-xs font-bold text-[#0F172A]">
                    {plan.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#64748B]">
                    {plan.detail}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mutual Funds SIP Modal */}
      {activeService === "mutual-funds" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mutual Funds SIP Estimator"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Start Mutual Fund SIP
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label
              htmlFor="sip-monthly"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Monthly SIP (min ₹100)
            </label>
            <input
              id="sip-monthly"
              type="number"
              inputMode="numeric"
              min={100}
              step={100}
              value={sipMonthly}
              onChange={(event) => setSipMonthly(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[3, 5, 10].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSipYears(yr)}
                  className={`cursor-pointer rounded-md border py-1.5 text-xs font-semibold ${
                    sipYears === yr
                      ? "border-[#0B2562] bg-[#EFF6FF] text-[#0B2562]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                  }`}
                >
                  {yr} Yrs
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-[#DBEAFE] bg-[#F4F7FF] p-3 text-xs text-[#1E293B]">
              <div>
                Invested:{" "}
                <strong className="tabular-nums">
                  ₹
                  {Math.round(sipMonthlyValue * sipMonths).toLocaleString(
                    "en-IN"
                  )}
                </strong>
              </div>
              <div className="mt-1">
                Illustrative value (12% p.a.):{" "}
                <strong className="text-[#0B2562] tabular-nums">
                  ₹{Math.round(sipCorpus).toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] text-[#64748B]">
              Illustrative estimate only; mutual fund returns are market-linked.
            </p>
            <button
              type="button"
              onClick={() => {
                closeModal();
                onNotify(
                  `SIP draft saved: ₹${Math.round(sipMonthlyValue).toLocaleString("en-IN")}/month (UI demo)`
                );
              }}
              className="mt-3 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              Start SIP
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
