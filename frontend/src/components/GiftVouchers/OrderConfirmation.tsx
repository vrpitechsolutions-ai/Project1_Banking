
import { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Download,
  MailCheck,
  MessageSquare,
  Send,
  Wallet,
} from "lucide-react";

export default function OrderConfirmation() {
  const [showPin, setShowPin] = useState(false);
  const [copied, setCopied] = useState(false);
  const [walletAdded, setWalletAdded] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const voucherCode = "AMZN-8924-XXXX-7102";

  const copyVoucherCode = async () => {
    try {
      await navigator.clipboard.writeText(voucherCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy voucher code.");
    }
  };

  const downloadInvoice = () => {
    const invoice = `
BHARAT COMMERCE
GIFT VOUCHER ORDER SUMMARY

Order ID: #BC-GFT-984210
NPCI UTR: 429810482910
Voucher Code: ${voucherCode}

Sample order summary. Not a valid GST invoice.
`;

    const blob = new Blob([invoice], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Bharat-Commerce-Invoice.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  const resendDetails = () => {
    setResendMessage(
      "Demo: Email and SMS resend request submitted."
    );
  };

  const addToWallet = () => {
    setWalletAdded(true);
  };

  return (
    <section className="w-full rounded-[13px] border border-[#D0D0D6] bg-white px-5 py-4 shadow-[0_2px_4px_rgba(0,0,0,0.06)] sm:px-6 sm:py-5">

      {/* Confirmation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D2D2D2] pb-4">

        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#C9FBDD] text-[#075B35]">
            <CheckCircle2 size={27} strokeWidth={2.4} />
          </div>

          <div className="min-w-0">
            <span className="inline-flex rounded-[5px] bg-[#D8FBE4] px-3 py-1.5 text-[11px] font-extrabold text-[#07552E]">
              CONFIRMED & DISPATCHED
            </span>

            <h2 className="mt-1 text-[18px] font-extrabold leading-tight text-[#191D29]">
              Gift Card Order Placed & Scheduled Successfully!
            </h2>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[12px] text-[#858585]">
            Order ID:{" "}
            <strong className="font-extrabold text-[#191D29]">
              #BC-GFT-984210
            </strong>
          </p>

          <p className="mt-1 text-[11px] text-[#858585]">
            NPCI UTR: 429810482910
          </p>
        </div>
      </div>

      {/* Voucher Information */}
      <div className="mt-4 rounded-[12px] border border-[#C9C9D6] bg-[#EEF0FF] px-4 py-4 sm:px-5">

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.65fr_1fr] sm:gap-5">

          {/* Voucher Code */}
          <div className="min-w-0 sm:border-r sm:border-[#C4C8D8] sm:pr-5">
            <p className="text-[12px] font-medium tracking-[0.8px] text-[#777D8B]">
              AMAZON PAY 16-DIGIT VOUCHER CODE
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="inline-flex min-h-[44px] items-center rounded-[7px] border border-[#C8C8D2] bg-white px-3 font-mono text-[15px] font-extrabold tracking-[1px] text-[#1E2431]">
                {voucherCode}
              </span>

              <button
                type="button"
                onClick={copyVoucherCode}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[7px] bg-[#DFE5F8] px-3 text-[12px] font-semibold text-[#173B82] transition hover:bg-[#D2DDF5]"
              >
                {copied ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Copy size={15} />
                )}
                {copied ? "Copied" : "Copy Code"}
              </button>
            </div>
          </div>

          {/* Security PIN */}
          <div className="min-w-0">
            <p className="text-[12px] font-medium tracking-[0.8px] text-[#777D8B]">
              SECRET SECURITY PIN
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="inline-flex min-h-[44px] min-w-[125px] items-center justify-center rounded-[7px] border border-[#C8C8D2] bg-white px-3 font-mono text-[15px] font-extrabold tracking-[3px] text-[#1E2431]">
                {showPin ? "4920" : "•••• 4920"}
              </span>

              <button
                type="button"
                onClick={() => setShowPin((value) => !value)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[7px] bg-[#DFE5F8] px-3 text-[12px] font-semibold text-[#202B43] transition hover:bg-[#D2DDF5]"
              >
                {showPin ? (
                  <EyeOff size={15} />
                ) : (
                  <Eye size={15} />
                )}
                {showPin ? "Hide PIN" : "Reveal PIN"}
              </button>
            </div>
          </div>
        </div>

        {/* Email and SMS */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#CFD2DF] pt-3">

          <p className="flex items-center gap-2 text-[12px] text-[#444B5A]">
            <MailCheck
              size={15}
              className="shrink-0 text-[#075B35]"
            />
            Copy sent to{" "}
            <strong className="font-bold text-[#191D29]">
              priya.sharma@example.com
            </strong>
          </p>

          <p className="flex items-center gap-2 text-[12px] text-[#444B5A]">
            <MessageSquare
              size={15}
              className="shrink-0 text-[#075B35]"
            />
            SMS dispatched to{" "}
            <strong className="font-bold text-[#191D29]">
              +91 98123 45678
            </strong>
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_0.8fr_0.8fr]">

        <button
          type="button"
          onClick={downloadInvoice}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] border border-[#BFC0C5] bg-white px-3 text-[13px] font-semibold text-[#20232D] transition hover:bg-[#F5F6FA]"
        >
          <Download size={16} className="text-[#173B82]" />
          Download Tax Invoice (GST)
        </button>

        <button
          type="button"
          onClick={resendDetails}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] border border-[#BFC0C5] bg-white px-3 text-[13px] font-semibold text-[#20232D] transition hover:bg-[#F5F6FA]"
        >
          <Send size={16} className="text-[#173B82]" />
          Resend Email / SMS
        </button>

        <button
          type="button"
          onClick={addToWallet}
          disabled={walletAdded}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[#203F91] px-3 text-[13px] font-bold text-white transition hover:bg-[#173477] disabled:bg-[#17643B]"
        >
          {walletAdded ? (
            <CheckCircle2 size={16} />
          ) : (
            <Wallet size={16} />
          )}

          {walletAdded
            ? "Added to Bharat Wallet"
            : "Add to Bharat Wallet"}
        </button>
      </div>

      {resendMessage && (
        <p className="mt-2 text-[11px] font-medium text-[#176438]">
          {resendMessage}
        </p>
      )}
    </section>
  );
}
