
import type { Dispatch, SetStateAction } from "react";
import {
  LockKeyhole,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Info,
} from "lucide-react";

import type { VoucherBrand } from "./FeaturedBrands";

export type PaymentMethod = "wallet" | "upi";

interface OrderSummaryProps {
  brand: VoucherBrand;
  quantity: number;
  subtotal: number;
  discount: number;
  coupon: string;
  setCoupon: Dispatch<SetStateAction<string>>;
  couponApplied: boolean;
  onApplyCoupon: () => void;
  couponDiscount: number;
  totalSavings: number;
  payable: number;
  paymentMethod: PaymentMethod;
  setPaymentMethod: Dispatch<SetStateAction<PaymentMethod>>;
  onProceedToPay: () => void;
}

export default function OrderSummary({
  brand,
  quantity,
  subtotal,
  discount,
  coupon,
  setCoupon,
  couponApplied,
  onApplyCoupon,
  couponDiscount,
  totalSavings,
  payable,
  paymentMethod,
  setPaymentMethod,
  onProceedToPay,
}: OrderSummaryProps) {
  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <section className="w-full rounded-[13px] border border-[#D4D6DC] bg-white p-4 shadow-[0_2px_5px_rgba(0,0,0,0.07)] sm:p-5">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#D8D8DE] pb-3">
        <h2 className="text-[18px] font-extrabold text-[#202634]">
          Order Summary
        </h2>

        <span className="rounded-md bg-[#DDF9E8] px-2.5 py-1 text-[11px] font-bold text-[#17633C]">
          {quantity} {quantity === 1 ? "Item" : "Items"}
        </span>
      </div>

      {/* Coupon */}
      <div className="mt-4">
        <label
          htmlFor="voucher-coupon"
          className="mb-2 block text-[12px] font-semibold text-[#252B36]"
        >
          Promo or Coupon Code
        </label>

        <div className="flex items-center gap-2">
          <div
            className={`relative flex h-[42px] min-w-0 flex-1 items-center rounded-lg border px-3 ${
              couponApplied
                ? "border-[#17633C] bg-[#F0FAF5]"
                : "border-[#D5D7DE] bg-white"
            }`}
          >
            <Tag size={14} className="mr-2 shrink-0 text-[#17633C]" />

            <input
              id="voucher-coupon"
              type="text"
              value={coupon}
              onChange={(event) => setCoupon(event.target.value)}
              placeholder="Enter coupon code"
              className="w-full min-w-0 bg-transparent text-[12px] font-bold uppercase text-[#174B35] outline-none placeholder:font-normal placeholder:text-[#999999]"
            />

            {couponApplied && (
              <CheckCircle2
                size={16}
                className="shrink-0 text-[#17633C]"
              />
            )}
          </div>

          <button
            type="button"
            onClick={onApplyCoupon}
            className="h-[42px] shrink-0 rounded-lg bg-[#DFE9FC] px-3 text-[11px] font-bold text-[#173B82] transition hover:bg-[#D2DDF5]"
          >
            {couponApplied ? "Applied" : "Apply"}
          </button>
        </div>

        {couponApplied && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold leading-4 text-[#17633C]">
            <Tag size={12} />
            '{coupon.toUpperCase()}' applied: Extra ₹50 festive credit discount!
          </p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="mt-4 space-y-2 border-y border-dashed border-[#DADCE2] py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] text-[#626A76]">
            Voucher Face Value ({brand.name})
          </span>

          <span className="text-[12px] font-bold text-[#202634]">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] text-[#17633C]">
            Brand Instant Discount (3%)
          </span>

          <span className="text-[12px] font-bold text-[#17633C]">
            -{formatPrice(discount)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] text-[#17633C]">
            Festive Coupon Code ({coupon.toUpperCase() || "GIFTBEST"})
          </span>

          <span className="text-[12px] font-bold text-[#17633C]">
            -{formatPrice(couponDiscount)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-[12px] text-[#626A76]">
            Convenience & SMS Fee
            <Info size={11} />
          </span>

          <span className="text-[12px] font-bold text-[#17633C]">
            FREE
          </span>
        </div>
      </div>

      {/* Net Payable */}
      <div className="border-b border-[#D8D8DE] py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-extrabold text-[#173B82]">
            Net Payable
          </span>

          <span className="text-[23px] font-extrabold text-[#173B82]">
            {formatPrice(payable)}
          </span>
        </div>

        <p className="mt-1 text-[10px] font-semibold text-[#17633C]">
          Total Savings: {formatPrice(totalSavings)} (
          {subtotal > 0
            ? ((totalSavings / subtotal) * 100).toFixed(1)
            : "0.0"}
          %)
        </p>
      </div>

      {/* Payment Methods */}
      <div className="mt-3">
        <h3 className="mb-2 text-[13px] font-bold text-[#252B36]">
          Fast Payment Rails:
        </h3>

        <div className="space-y-2">
          {/* Bharat Wallet */}
          <button
            type="button"
            onClick={() => setPaymentMethod("wallet")}
            aria-pressed={paymentMethod === "wallet"}
            className={`flex min-h-[58px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
              paymentMethod === "wallet"
                ? "border-[2px] border-[#173B82] bg-[#F0F3FF]"
                : "border border-[#D1D3D9] bg-white hover:border-[#A8B5D0]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border ${
                  paymentMethod === "wallet"
                    ? "border-[#173B82] bg-[#173B82]"
                    : "border-[#9299A5] bg-white"
                }`}
              >
                {paymentMethod === "wallet" && (
                  <span className="h-[7px] w-[7px] rounded-full bg-white" />
                )}
              </span>

              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[#202634]">
                  Bharat Wallet (1-Click)
                </p>

                <p className="mt-0.5 text-[10px] text-[#858B95]">
                  Available:{" "}
                  <strong className="text-[#173B82]">
                    ₹14,250.00
                  </strong>
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-md bg-[#D8F9E4] px-2 py-1 text-[10px] font-bold text-[#17633C]">
              Fastest
            </span>
          </button>

          {/* UPI */}
          <button
            type="button"
            onClick={() => setPaymentMethod("upi")}
            aria-pressed={paymentMethod === "upi"}
            className={`flex min-h-[58px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
              paymentMethod === "upi"
                ? "border-[2px] border-[#173B82] bg-[#F0F3FF]"
                : "border border-[#D1D3D9] bg-white hover:border-[#A8B5D0]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border ${
                  paymentMethod === "upi"
                    ? "border-[#173B82] bg-[#173B82]"
                    : "border-[#9299A5] bg-white"
                }`}
              >
                {paymentMethod === "upi" && (
                  <span className="h-[7px] w-[7px] rounded-full bg-white" />
                )}
              </span>

              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[#202634]">
                  UPI AutoPay / QR
                </p>

                <p className="mt-0.5 text-[10px] text-[#858B95]">
                  GPay, PhonePe, Paytm, BHIM
                </p>
              </div>
            </div>

            <span className="shrink-0 text-[10px] font-bold text-[#858B95]">
              UPI
            </span>
          </button>
        </div>
      </div>

      {/* Proceed Button */}
      <button
        type="button"
        onClick={onProceedToPay}
        className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#082F7C] px-3 text-[16px] font-extrabold text-white shadow-sm transition hover:bg-[#062765] active:scale-[0.99]"
      >
        <LockKeyhole size={17} />
        Proceed to Pay {formatPrice(payable).replace(".00", "")}
      </button>

      {/* Security Note */}
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#858B95]">
        <ShieldCheck size={12} className="shrink-0 text-[#17633C]" />
        256-Bit SSL Encrypted • Instant Refund Guarantee
      </p>
    </section>
  );
}
