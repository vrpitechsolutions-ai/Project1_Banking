import { Check, FileText, ShieldCheck, Wallet } from "lucide-react";

export type PaymentMethod = "wallet" | "upi";

type CheckoutSidebarProps = {
  mobile: string;
  selectedProduct: string;
  productDescription: string;
  baseAmount: number;
  discount: number;
  total: number;
  promoApplied: boolean;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onProceed: () => void;
  onSupport: () => void;
};

export default function CheckoutSidebar({
  mobile,
  selectedProduct,
  productDescription,
  baseAmount,
  discount,
  total,
  promoApplied,
  paymentMethod,
  onPaymentMethodChange,
  onProceed,
  onSupport,
}: CheckoutSidebarProps) {
  return (
    <aside className="space-y-2.5">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-100 px-3 py-2">
          <div>
            <p className="text-[7px] font-bold uppercase tracking-wide text-slate-400">
              Step 2 of 2
            </p>
            <h2 className="text-xs font-extrabold text-slate-900">
              Order Summary &amp; Checkout
            </h2>
          </div>
          <span className="rounded-full bg-blue-50 p-1.5 text-blue-900">
            <ShieldCheck size={13} />
          </span>
        </div>

        <div className="p-2">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-2">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[9px] text-slate-800">
                {selectedProduct}
              </strong>
              <Check size={12} className="text-emerald-600" />
            </div>
            <p className="mt-0.5 text-[8px] text-slate-500">
              Mobile: +91 {mobile || "98765 43210"} (Rajesh Sharma)
            </p>
            <p className="mt-0.5 text-[7px] text-slate-500">
              {productDescription}
            </p>
          </div>

          <dl className="mt-1.5 space-y-0.5 text-[8px]">
            <div className="flex justify-between">
              <dt className="text-slate-500">Base Plan Amount</dt>
              <dd className="font-bold text-slate-800">₹{baseAmount.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Platform Convenience Fee</dt>
              <dd className="font-bold text-emerald-700">FREE (₹0.00)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">
                Coupon Discount ({promoApplied ? "BHARAT100" : "—"})
              </dt>
              <dd className="font-bold text-emerald-700">-₹{discount.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Applicable GST (18% inclusive)</dt>
              <dd className="text-slate-600">Included</dd>
            </div>
          </dl>

          <div className="mt-1.5 border-y border-slate-200 py-1">
            <p className="text-[8px] font-bold text-slate-600">Net Payable Amount</p>
            <div className="flex items-end justify-between">
              <p className="text-[7px] text-emerald-700">
                You saved ₹{discount.toFixed(2)} on this order
              </p>
              <strong className="text-lg font-extrabold leading-none text-blue-900">
                ₹{total.toFixed(2)}
              </strong>
            </div>
          </div>

          <p className="mb-1 mt-1.5 text-[8px] font-bold text-slate-700">
            Select Fast Payment Mode
          </p>
          <button
            type="button"
            onClick={() => onPaymentMethodChange("wallet")}
            aria-pressed={paymentMethod === "wallet"}
            className={`mb-1 flex w-full items-center gap-2 rounded-md border p-1 text-left ${
              paymentMethod === "wallet"
                ? "border-blue-900 bg-blue-50"
                : "border-slate-200"
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full border ${
                paymentMethod === "wallet"
                  ? "border-blue-900 bg-blue-900 ring-2 ring-blue-200"
                  : "border-slate-400"
              }`}
            />
            <Wallet size={13} className="text-blue-900" />
            <span className="flex-1">
              <strong className="block text-[8px] text-slate-800">
                Bharat Commerce Wallet
              </strong>
              <small className="text-[7px] text-slate-500">
                Available Balance: ₹12,450.00
              </small>
            </span>
            <span className="rounded bg-emerald-100 px-1.5 py-1 text-[7px] font-bold text-emerald-800">
              1-Click Pay
            </span>
          </button>
          <button
            type="button"
            onClick={() => onPaymentMethodChange("upi")}
            aria-pressed={paymentMethod === "upi"}
            className={`flex w-full items-center gap-2 rounded-md border p-1 text-left ${
              paymentMethod === "upi"
                ? "border-blue-900 bg-blue-50"
                : "border-slate-200"
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full border ${
                paymentMethod === "upi"
                  ? "border-blue-900 bg-blue-900 ring-2 ring-blue-200"
                  : "border-slate-400"
              }`}
            />
            <span className="flex-1">
              <strong className="block text-[8px] text-slate-800">
                Instant UPI / RuPay
              </strong>
              <small className="text-[7px] text-slate-500">
                GPay, PhonePe, Paytm, Any Bank UPI
              </small>
            </span>
            <span className="text-[8px] text-slate-400">›</span>
          </button>

          <button
            type="button"
            onClick={onProceed}
            className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-md bg-blue-900 px-3 py-1.5 text-[9px] font-bold text-white shadow-sm hover:bg-blue-800"
          >
            <ShieldCheck size={12} /> Proceed to Pay ₹{total.toFixed(2)}
          </button>
          <div className="mt-1 rounded-md border border-emerald-100 bg-emerald-50 p-1 text-[7px] leading-relaxed text-emerald-900">
            <strong className="flex items-center gap-1 text-[8px]">
              <Check size={11} /> Instant 30-sec recharge confirmation or 100%
              auto-refund
            </strong>
            Encrypted with 256-bit SSL · BBPS &amp; NPCI Certified
          </div>
          <p className="mt-1 text-center text-[7px] text-slate-500">
            Need assistance with your plan?{" "}
            <button
              type="button"
              onClick={onSupport}
              className="font-bold text-blue-800"
            >
              Chat with Bharat Mitra
            </button>
          </p>
        </div>
      </section>

      <section className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
        <FileText size={16} className="text-blue-800" />
        <span>
          <strong className="block text-[9px] text-slate-800">
            Automated GST Invoices
          </strong>
          <small className="text-[8px] text-slate-500">
            Tax invoices sent directly to your registered business email
            instantly.
          </small>
        </span>
      </section>
    </aside>
  );
}
