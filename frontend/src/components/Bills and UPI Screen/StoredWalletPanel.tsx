
import { useState } from "react";
import {
  X,
  ShieldCheck,
  CirclePlus,
  Landmark,
  ChevronRight,
  LockKeyhole,
  Zap,
  Info,
} from "lucide-react";

type StoredWalletPanelProps = {
  onClose: () => void;
};

function StoredWalletPanel({ onClose }: StoredWalletPanelProps) {
  const [amount, setAmount] = useState("1000");
  const [message, setMessage] = useState("");

  const quickAmounts = ["500", "1000", "2000", "5000"];

  const showMessage = (text: string) => {
    setMessage(text);
  };

  const handleProceed = () => {
    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      showMessage("Please enter a valid amount.");
      return;
    }

    if (numericAmount > 200000) {
      showMessage("Amount exceeds the wallet limit.");
      return;
    }

    showMessage(
      `₹${numericAmount.toLocaleString("en-IN")} top-up is ready. Payment gateway is not connected.`
    );
  };

  return (
    <section className="relative flex h-full min-h-0 flex-col overflow-hidden bg-white text-[#202638]">
      <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#E0E2EA] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173B91]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="4"
                y="3"
                width="16"
                height="18"
                rx="3"
                fill="#7898E8"
                opacity="0.35"
              />
              <rect
                x="7"
                y="6"
                width="13"
                height="12"
                rx="2"
                fill="#AFC5FF"
              />
              <path
                d="M4 8.5C4 7.4 4.9 6.5 6 6.5H18"
                stroke="#DCE7FF"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <rect
                x="14"
                y="10"
                width="7"
                height="5"
                rx="1.5"
                fill="#173B91"
              />
              <circle cx="16.5" cy="12.5" r="0.8" fill="#FFFFFF" />
            </svg>
          </div>

          <div>
            <h2 className="text-[18px] font-bold leading-5 text-[#092F78]">
              Bharat Stored Wallet
            </h2>
            <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#397C63]">
              <ShieldCheck size={11} />
              NPCI PPI LICENSED
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close wallet"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D9E2] text-[#505666] hover:bg-[#F1F3F8]"
        >
          <X size={19} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-0 pt-5">
        <div className="flex flex-col gap-5">
          <div className="flex h-[255px] shrink-0 flex-col rounded-xl bg-gradient-to-br from-[#082D78] to-[#173F9A] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium tracking-wide">
                STORED PREPAID BALANCE
              </span>

              <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#E6B64C]/50 bg-white/15 px-2 py-1 text-[10px] font-semibold text-[#FFF0C5]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFB21B]" />
                Instant UPI Ready
              </span>
            </div>

            <h1 className="mt-2 text-[30px] font-extrabold tracking-tight">
              ₹14,250.00
            </h1>

            <div className="mt-3 rounded-lg border border-white/10 bg-[#06296C]/70 p-3">
              <div className="flex items-center justify-between text-[10px] text-[#E2E9FA]">
                <span>Monthly Limit Remaining</span>
                <span className="font-semibold text-white">
                  Full KYC Verified
                </span>
              </div>

              <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-[#49618F]">
                <div className="h-full w-[92%] rounded-full bg-[#FFAE16]" />
              </div>

              <div className="mt-2 flex justify-between text-[9px] text-[#D0D9EE]">
                <span>₹1,85,750 left</span>
                <span>Max ₹2,00,000/mo</span>
              </div>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  showMessage("Enter an amount below to add money to your wallet.")
                }
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#FFA914] text-[12px] font-bold text-[#17233B] hover:bg-[#F5A00B]"
              >
                <CirclePlus size={16} />
                Add Money
              </button>

              <button
                onClick={() =>
                  showMessage(
                    "Bank transfer is currently unavailable because the banking service is not connected."
                  )
                }
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/10 text-[12px] font-medium text-white hover:bg-white/20"
              >
                <span className="text-[16px] font-semibold">₹</span>
                Transfer to Bank
              </button>
            </div>
          </div>

          <div className="flex-none rounded-xl border border-[#D9DCE8] bg-[#F1F2FF] p-4">
            <h3 className="mb-2 text-sm font-bold text-[#202638]">
              Top-up Wallet Quickly
            </h3>

            <div className="flex h-10 items-center rounded-lg border border-[#D0D3DF] bg-white px-3">
              <span className="mr-2 text-base font-bold text-[#42495A]">
                ₹
              </span>

              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                aria-label="Top-up amount"
                placeholder="Enter amount"
                className="min-w-0 flex-1 bg-transparent text-[18px] font-bold text-[#202638] outline-none"
              />

              <button
                onClick={handleProceed}
                className="rounded-md bg-[#092F78] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#17418E]"
              >
                Proceed
              </button>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  onClick={() => {
                    setAmount(value);
                    setMessage("");
                  }}
                  className={`h-7 rounded-md border text-[11px] font-semibold transition-colors ${
                    amount === value
                      ? "border-[#092F78] bg-[#092F78] text-white"
                      : "border-[#D0D3DF] bg-white text-[#343B4B] hover:border-[#092F78]"
                  }`}
                >
                  + ₹{Number(value).toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <div className="my-3 border-t border-[#D9DCE8]" />

            <p className="mb-2 text-[10px] font-bold tracking-wide text-[#7A8090]">
              FUNDING SOURCE
            </p>

            <div className="flex h-9 items-center justify-between rounded-lg border border-[#D9DCE8] bg-white px-2">
              <div className="flex items-center gap-2">
                <Landmark size={17} className="text-[#092F78]" />
                <span className="text-[12px] font-medium text-[#202638]">
                  HDFC Bank •••• 4092
                </span>
              </div>

              <span className="rounded border border-[#B8E8D5] bg-[#E5F8F0] px-2 py-1 text-[10px] font-semibold text-[#276E55]">
                Auto-selected
              </span>
            </div>

            <button
              onClick={() =>
                showMessage(
                  "Connect a UPI app to use UPI 1-Click Pay. This service is not connected yet."
                )
              }
              className="mt-2 flex h-9 w-full items-center justify-between rounded-lg border border-[#D9DCE8] bg-white px-2 hover:border-[#092F78]"
            >
              <span className="flex items-center gap-2 text-[12px] font-medium text-[#202638]">
                <Zap size={16} className="text-[#A87918]" />
                UPI 1-Click Pay (Any UPI App)
              </span>

              <ChevronRight size={16} className="text-[#707789]" />
            </button>
          </div>
        </div>
      </div>

      <footer className="flex h-[53px] shrink-0 items-center justify-between border-t border-[#D9DCE8] bg-[#FCFCFF] px-4">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[#747A89]">
          <LockKeyhole size={14} />
          256-Bit Bank Grade SSL
        </span>

        <button
          onClick={() =>
            showMessage("Payment dispute support is not connected yet.")
          }
          className="whitespace-nowrap text-[11px] font-semibold text-[#092F78] hover:underline"
        >
          Dispute a Payment?
        </button>
      </footer>

      {message && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#17233B]/40 px-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wallet-popup-title"
            className="w-full max-w-[340px] rounded-xl border border-[#E0E3EC] bg-white p-5 shadow-[0_12px_35px_rgba(15,30,65,0.25)]"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDF2FC] text-[#092F78]">
                  <Info size={21} />
                </div>

                <div>
                  <h3
                    id="wallet-popup-title"
                    className="text-[15px] font-bold text-[#202638]"
                  >
                    Information
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#858B99]">
                    Bharat Stored Wallet
                  </p>
                </div>
              </div>

              <button
                onClick={() => setMessage("")}
                aria-label="Close popup"
                className="rounded-md p-1 text-[#858B99] hover:bg-[#F1F3F8] hover:text-[#202638]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-4 border-t border-[#E8EAF0]" />

            <p className="text-[13px] leading-6 text-[#52596A]">
              {message}
            </p>

            <button
              onClick={() => setMessage("")}
              className="mt-5 h-10 w-full rounded-lg bg-[#092F78] text-[13px] font-semibold text-white transition-colors hover:bg-[#17418E]"
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default StoredWalletPanel;
