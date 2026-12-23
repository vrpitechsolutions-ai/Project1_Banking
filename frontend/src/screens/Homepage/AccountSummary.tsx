import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  CheckCircle2,
  CreditCard,
  PauseCircle,
  PiggyBank,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

interface AccountSummaryProps {
  walletBalance: number;
  onAddMoney: (amount: number) => void;
  onDebitWallet: (amount: number, reason: string) => void;
  onNotify: (message: string) => void;
}

interface MandateItem {
  id: string;
  name: string;
  date: string;
  amount: string;
  status: "Active" | "Paused";
}

type ActiveModal = "add-money" | "mandates" | "credit" | "gold" | null;

// Indicative rate matching the Figma slide ("Live Buy: ₹7,820/g (+1.4%)")
const GOLD_PRICE_PER_GRAM = 7820;

const INITIAL_MANDATES: MandateItem[] = [
  {
    id: "m1",
    name: "Broadband Fiber Plan",
    date: "05 Nov",
    amount: "₹1,499",
    status: "Active",
  },
  {
    id: "m2",
    name: "SIP - Bharat Index Fund",
    date: "10 Nov",
    amount: "₹2,500",
    status: "Active",
  },
  {
    id: "m3",
    name: "Cloud Storage Annual",
    date: "18 Nov",
    amount: "₹650",
    status: "Active",
  },
];

export default function AccountSummary({
  walletBalance,
  onAddMoney,
  onDebitWallet,
  onNotify,
}: AccountSummaryProps) {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [amountInput, setAmountInput] = useState("1000");
  const [modalError, setModalError] = useState("");
  const [mandates, setMandates] = useState<MandateItem[]>(INITIAL_MANDATES);
  const [creditActivated, setCreditActivated] = useState(false);
  const [goldGrams, setGoldGrams] = useState(2.45);
  const [goldMode, setGoldMode] = useState<"buy" | "sell">("buy");
  const [goldAmountInput, setGoldAmountInput] = useState("1000");

  useEffect(() => {
    if (!activeModal) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveModal(null);
        setModalError("");
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeModal]);

  const activeMandatesCount = mandates.filter(
    (item) => item.status === "Active"
  ).length;

  const formattedWallet = `₹${walletBalance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  function openModal(modal: Exclude<ActiveModal, null>) {
    setModalError("");
    setActiveModal(modal);
  }

  function closeModal() {
    setActiveModal(null);
    setModalError("");
  }

  function handleAddMoneySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 500000) {
      setModalError("Enter an amount between ₹1 and ₹5,00,000.");
      return;
    }

    onAddMoney(parsed);
    setAmountInput("1000");
    closeModal();
  }

  function handleToggleMandate(id: string) {
    setMandates((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === "Active" ? "Paused" : "Active";
        onNotify(`${item.name} AutoPay ${nextStatus.toLowerCase()} (UI demo)`);
        return { ...item, status: nextStatus };
      })
    );
  }

  function handleConfirmCredit() {
    setCreditActivated(true);
    closeModal();
    onNotify("Pre-approved ₹1,50,000 credit line activated (UI demo)");
  }

  function handleGoldSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(goldAmountInput);
    if (!Number.isFinite(amount) || amount < 10) {
      setModalError("Enter an amount of at least ₹10.");
      return;
    }

    const gramsDelta = amount / GOLD_PRICE_PER_GRAM;

    if (goldMode === "buy") {
      if (amount > walletBalance) {
        setModalError("Insufficient Bharat Pay Wallet balance.");
        return;
      }
      setGoldGrams((prev) => Number((prev + gramsDelta).toFixed(4)));
      onDebitWallet(
        amount,
        `Bought ${gramsDelta.toFixed(4)} g 24K gold for ₹${amount.toLocaleString("en-IN")}`
      );
      closeModal();
      return;
    }

    if (gramsDelta > goldGrams + 1e-6) {
      setModalError("Amount exceeds your current 24K gold holding.");
      return;
    }

    setGoldGrams((prev) =>
      Math.max(0, Number((prev - gramsDelta).toFixed(4)))
    );
    onAddMoney(amount);
    onNotify(
      `Sold ${gramsDelta.toFixed(4)} g 24K gold — ₹${amount.toLocaleString("en-IN")} added`
    );
    closeModal();
  }

  return (
    <section aria-label="Account summary" className="w-full">
      <div className="w-full rounded-[14px] border border-[#DCE2EC] bg-white shadow-[0_1px_4px_rgba(15,23,42,0.03)] lg:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Bharat Pay Wallet */}
          <div className="relative flex items-start justify-between gap-2 border-b border-[#E2E8F0] px-4 py-4 sm:border-r sm:px-5 lg:border-b-0 lg:border-r-0 lg:px-2.5 lg:py-0 xl:px-4 2xl:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] lg:gap-1 lg:text-[10.5px] xl:gap-1.5 xl:text-[11.5px] 2xl:text-[12px]">
                <Wallet className="h-[14px] w-[14px] shrink-0 text-[#0B2562] lg:h-[13px] lg:w-[13px] xl:h-[14px] xl:w-[14px]" />
                <span className="truncate">Bharat Pay Wallet</span>
              </div>
              <div className="mt-1.5 whitespace-nowrap text-[20px] font-bold tracking-tight text-[#0B2562] tabular-nums lg:text-[18px] xl:text-[20px] 2xl:text-[21px]">
                {formattedWallet}
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#15803D] lg:text-[10px] xl:text-[10.5px] 2xl:text-[11px]">
                <ShieldCheck className="h-[13px] w-[13px] shrink-0 lg:h-[12px] lg:w-[12px] xl:h-[13px] xl:w-[13px]" />
                <span className="whitespace-nowrap">Pre-Verified Bank KYC</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openModal("add-money")}
              className="mt-0.5 min-h-[32px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#CFD8E6] bg-[#F4F7FC] px-2.5 py-1 text-[11.5px] font-semibold text-[#0B2562] transition-colors hover:bg-[#E8EEF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2562]/40 lg:px-2 lg:text-[11px] xl:px-3 xl:text-[12px]"
            >
              + Add
            </button>

            {/* Inset vertical divider matching Figma */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 right-0 top-0 hidden w-px bg-[#DDE3EC] lg:block"
            />
          </div>

          {/* 2. RuPay UPI AutoPay */}
          <div className="relative flex items-start justify-between gap-2 border-b border-[#E2E8F0] px-4 py-4 sm:px-5 lg:border-b-0 lg:px-2.5 lg:py-0 xl:px-4 2xl:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] lg:gap-1 lg:text-[10.5px] xl:gap-1.5 xl:text-[11.5px] 2xl:text-[12px]">
                <RefreshCw className="h-[14px] w-[14px] shrink-0 text-[#D97706] lg:h-[13px] lg:w-[13px] xl:h-[14px] xl:w-[14px]" />
                <span className="truncate">RuPay UPI AutoPay</span>
              </div>
              <div className="mt-1.5 text-[16px] font-bold leading-[1.2] text-[#0F172A] lg:text-[15px] xl:text-[16px] 2xl:text-[17px]">
                <div>
                  {activeMandatesCount}{" "}
                  {activeMandatesCount === 1 ? "Mandate" : "Mandates"}
                </div>
                <div>Active</div>
              </div>
              <div className="mt-1 text-[11px] leading-[1.35] text-[#64748B] lg:text-[10px] xl:text-[10.5px] 2xl:text-[11px]">
                <div>Next run: 05 Nov</div>
                <div>(₹1,499)</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openModal("mandates")}
              className="mt-1 min-h-[30px] shrink-0 cursor-pointer whitespace-nowrap px-0.5 text-[11.5px] font-semibold text-[#0B2562] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2562]/40 lg:text-[11px] xl:text-[12px]"
            >
              Manage
            </button>

            {/* Inset vertical divider matching Figma */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 right-0 top-0 hidden w-px bg-[#DDE3EC] lg:block"
            />
          </div>

          {/* 3. Pre-Approved Credit */}
          <div className="relative flex items-start justify-between gap-2 border-b border-[#E2E8F0] px-4 py-4 sm:border-b-0 sm:border-r sm:px-5 lg:border-r-0 lg:px-2.5 lg:py-0 xl:px-4 2xl:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] lg:gap-1 lg:text-[10.5px] xl:gap-1.5 xl:text-[11.5px] 2xl:text-[12px]">
                <CreditCard className="h-[14px] w-[14px] shrink-0 text-[#0B2562] lg:h-[13px] lg:w-[13px] xl:h-[14px] xl:w-[14px]" />
                <span className="truncate">Pre-Approved Credit</span>
              </div>
              <div className="mt-1.5 whitespace-nowrap text-[20px] font-bold tracking-tight text-[#0F172A] tabular-nums lg:text-[18px] xl:text-[20px] 2xl:text-[21px]">
                ₹1,50,000
              </div>
              <div className="mt-1 whitespace-nowrap text-[11px] font-semibold text-[#15803D] lg:text-[10px] xl:text-[10.5px] 2xl:text-[11px]">
                0% Interest for 30 Days
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!creditActivated) openModal("credit");
              }}
              disabled={creditActivated}
              className={`mt-0.5 min-h-[32px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-[11.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2562]/40 lg:px-2.5 lg:text-[11px] xl:px-3.5 xl:text-[12px] ${
                creditActivated
                  ? "inline-flex cursor-default items-center gap-1 border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                  : "cursor-pointer bg-[#0B2E78] text-white hover:bg-[#092461]"
              }`}
            >
              {creditActivated ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Active</span>
                </>
              ) : (
                "Activate"
              )}
            </button>

            {/* Inset vertical divider matching Figma */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 right-0 top-0 hidden w-px bg-[#DDE3EC] lg:block"
            />
          </div>

          {/* 4. Bharat Gold Vault (24K) */}
          <div className="flex items-start justify-between gap-2 px-4 py-4 sm:px-5 lg:px-2.5 lg:py-0 xl:px-4 2xl:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] lg:gap-1 lg:text-[10.5px] xl:gap-1.5 xl:text-[11.5px] 2xl:text-[12px]">
                <PiggyBank className="h-[14px] w-[14px] shrink-0 text-[#D97706] lg:h-[13px] lg:w-[13px] xl:h-[14px] xl:w-[14px]" />
                <span className="truncate">Bharat Gold Vault (24K)</span>
              </div>
              <div className="mt-1.5 whitespace-nowrap text-[20px] font-bold tracking-tight text-[#0F172A] tabular-nums lg:text-[18px] xl:text-[20px] 2xl:text-[21px]">
                {goldGrams.toFixed(4)} g
              </div>
              <div className="mt-1 whitespace-nowrap text-[11px] text-[#64748B] lg:text-[10px] xl:text-[10.5px] 2xl:text-[11px]">
                Live Buy: ₹7,820/g (+1.4%)
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setGoldMode("buy");
                openModal("gold");
              }}
              className="mt-0.5 min-h-[32px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-[#CFD8E6] bg-[#F4F7FC] px-2.5 py-1 text-[11.5px] font-semibold text-[#0B2562] transition-colors hover:bg-[#E8EEF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2562]/40 lg:px-2 lg:text-[11px] xl:px-3 xl:text-[12px]"
            >
              Buy / Sell
            </button>
          </div>
        </div>
      </div>

      {/* Add Money Modal */}
      {activeModal === "add-money" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Money to Wallet"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <form
            onSubmit={handleAddMoneySubmit}
            className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Add Money to Wallet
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
              Current balance: <strong>{formattedWallet}</strong>
            </p>
            <label
              htmlFor="summary-add-amount"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Amount (INR)
            </label>
            <input
              id="summary-add-amount"
              type="number"
              inputMode="numeric"
              min={1}
              max={500000}
              step={1}
              autoFocus
              value={amountInput}
              onChange={(event) => {
                setAmountInput(event.target.value);
                setModalError("");
              }}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            {modalError && (
              <p className="mt-1.5 text-[11px] text-red-600">{modalError}</p>
            )}
            <div className="mt-3 flex gap-2">
              {["500", "1000", "2000"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountInput(preset);
                    setModalError("");
                  }}
                  className="flex-1 cursor-pointer rounded-md border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                >
                  +₹{preset}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              Add to Bharat Pay Wallet
            </button>
          </form>
        </div>
      )}

      {/* AutoPay Mandates Modal */}
      {activeModal === "mandates" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="RuPay UPI AutoPay Mandates"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                UPI AutoPay Mandates ({activeMandatesCount} Active)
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
            <div className="mt-3 divide-y divide-[#F1F5F9]">
              {mandates.map((mandate) => (
                <div
                  key={mandate.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#1E293B]">
                      {mandate.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                      <span>Next run: {mandate.date}</span>
                      <span>•</span>
                      <span
                        className={
                          mandate.status === "Active"
                            ? "font-semibold text-[#15803D]"
                            : "font-semibold text-amber-700"
                        }
                      >
                        {mandate.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold text-[#0B2562] tabular-nums">
                      {mandate.amount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleMandate(mandate.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#0B2562] hover:underline"
                    >
                      {mandate.status === "Active" ? (
                        <>
                          <PauseCircle className="h-3.5 w-3.5" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-3.5 w-3.5" />
                          <span>Resume</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Activate Pre-Approved Credit Modal */}
      {activeModal === "credit" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Activate Pre-Approved Credit"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Activate Credit Line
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
                Credit limit: <strong>₹1,50,000</strong>
              </div>
              <div className="mt-1 text-[#15803D]">
                0% interest for the first 30 days
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#64748B]">
              UI preview only — backend KYC and lender approval connect here
              before enabling live credit drawdown.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="min-h-[38px] cursor-pointer rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCredit}
                className="min-h-[38px] cursor-pointer rounded-lg bg-[#0B2E78] text-xs font-semibold text-white hover:bg-[#092461]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gold Vault Buy / Sell Modal */}
      {activeModal === "gold" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bharat Gold Vault"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
        >
          <form
            onSubmit={handleGoldSubmit}
            className="max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Bharat Gold Vault (24K)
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

            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-[#334155]">
              <div>
                Holdings: <strong>{goldGrams.toFixed(4)} g</strong>
              </div>
              <div className="mt-1">
                Indicative rate (Figma demo):{" "}
                <strong>₹7,820/g (+1.4%)</strong>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F1F5F9] p-1">
              {(["buy", "sell"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setGoldMode(mode);
                    setModalError("");
                  }}
                  className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${
                    goldMode === mode
                      ? "bg-white text-[#0B2562] shadow-sm"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <label
              htmlFor="gold-amount-inr"
              className="mt-3 block text-xs font-medium text-[#475569]"
            >
              Amount (INR)
            </label>
            <input
              id="gold-amount-inr"
              type="number"
              inputMode="numeric"
              min={10}
              step="1"
              value={goldAmountInput}
              onChange={(event) => {
                setGoldAmountInput(event.target.value);
                setModalError("");
              }}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-base text-[#0F172A] focus:border-[#0B2562] focus:outline-none sm:text-sm"
            />
            <p className="mt-1 text-[11px] text-[#64748B]">
              Approx.{" "}
              <strong>
                {Number.isFinite(Number(goldAmountInput)) &&
                Number(goldAmountInput) > 0
                  ? (Number(goldAmountInput) / GOLD_PRICE_PER_GRAM).toFixed(4)
                  : "0.0000"}{" "}
                g
              </strong>
            </p>
            {modalError && (
              <p className="mt-1.5 text-[11px] text-red-600">{modalError}</p>
            )}
            <button
              type="submit"
              className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-[#0E3272] py-2 text-sm font-semibold text-white hover:bg-[#0B2562]"
            >
              {goldMode === "buy" ? "Buy 24K Gold" : "Sell 24K Gold"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
