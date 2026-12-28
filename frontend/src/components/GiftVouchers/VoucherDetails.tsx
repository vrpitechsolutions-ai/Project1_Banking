
import { useState, type Dispatch, type SetStateAction } from "react";
import {
  Minus,
  Plus,
  Info,
  ShieldCheck,
  Tag,
  Wallet,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import type { VoucherBrand } from "./FeaturedBrands";

interface VoucherDetailsProps {
  brand: VoucherBrand;
  selectedAmount: number;
  setSelectedAmount: Dispatch<SetStateAction<number>>;
  customAmount: string;
  setCustomAmount: Dispatch<SetStateAction<string>>;
  quantity: number;
  setQuantity: Dispatch<SetStateAction<number>>;
}

const denominations = [
  { amount: 250, saving: "Save ₹7.50" },
  { amount: 500, saving: "Save ₹15" },
  { amount: 1000, saving: "Save ₹30" },
  { amount: 2500, saving: "Save ₹75" },
  { amount: 5000, saving: "Save ₹150" },
  { amount: 10000, saving: "Save ₹300" },
];

const redemptionDetails: Record<number, string[]> = {
  1: [
    "Open Amazon.in app or website and go to Amazon Pay Dashboard.",
    "Tap on Add Gift Card to Balance and enter the voucher code and PIN.",
    "Funds can be used across eligible Amazon products and services.",
  ],
  2: [
    "Open Flipkart app or website.",
    "Go to My Account and select Gift Cards.",
    "Enter the voucher code and PIN to redeem your balance.",
  ],
  3: [
    "Open the Zomato app.",
    "Go to your profile and select the applicable gift card or voucher option.",
    "Apply the voucher during an eligible food order.",
  ],
  4: [
    "Open the MakeMyTrip app or website.",
    "Select your travel booking and proceed to payment.",
    "Apply the gift card code in the gift card section.",
  ],
  5: [
    "Open the BookMyShow app or website.",
    "Select your movie, event or entertainment ticket.",
    "Apply the voucher code during checkout.",
  ],
  6: [
    "Open Google Play Store.",
    "Select your profile and choose Payments & subscriptions.",
    "Select Redeem code and enter your gift code.",
  ],
  7: [
    "Visit a Croma store or open the Croma website.",
    "Select your eligible products.",
    "Provide the gift card details during payment.",
  ],
  8: [
    "Visit the Tata CLiQ website or app.",
    "Choose eligible luxury or fashion products.",
    "Apply the gift voucher at checkout.",
  ],
  9: [
    "Visit a Reliance Digital store or website.",
    "Choose your eligible electronics products.",
    "Provide the gift card details during checkout.",
  ],
};

const brandValidity: Record<number, string> = {
  1: "1 Year Validity from date of issue",
  2: "12 Months Validity from date of issue",
  3: "6 Months Validity from date of issue",
  4: "1 Year Validity from date of issue",
  5: "12 Months Validity from date of issue",
  6: "12 Months Validity from date of issue",
  7: "12 Months Validity from date of issue",
  8: "12 Months Validity from date of issue",
  9: "12 Months Validity from date of issue",
};

export default function VoucherDetails({
  brand,
  selectedAmount,
  setSelectedAmount,
  customAmount,
  setCustomAmount,
  quantity,
  setQuantity,
}: VoucherDetailsProps) {
  const [showRedemption, setShowRedemption] = useState(true);

  const customValue = Number(customAmount);

  const customValid =
    customAmount.trim() === "" ||
    (
      Number.isFinite(customValue) &&
      customValue >= 100 &&
      customValue <= 50000 &&
      customValue % 50 === 0
    );

  const faceValue =
    customAmount.trim() !== "" && customValid
      ? customValue
      : selectedAmount;

  const subtotal = faceValue * quantity;
  const discount = Math.round(subtotal * 0.03);
  const payable = subtotal - discount;

  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN")}`;

  const handleCustomAmount = (value: string) => {
    if (/^\d*$/.test(value)) {
      setCustomAmount(value);
    }
  };

  const handleQuantity = (value: number) => {
    setQuantity(Math.min(10, Math.max(1, value)));
  };

  const redemptionSteps =
    redemptionDetails[brand.id] ?? [
      "Open the brand's official app or website.",
      "Choose an eligible product or service.",
      "Apply the gift voucher during checkout.",
    ];

  const logoText =
    brand.id === 1
      ? "apay"
      : brand.displayLogo || brand.logo;

  return (
    <section className="w-full rounded-[16px] border border-[#D7D9DF] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6">

      {/* Brand Information Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7D9DF] pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-xl border text-[20px] font-extrabold"
            style={{
              backgroundColor: brand.color,
              borderColor: brand.border,
              color: brand.logoColor,
            }}
          >
            {logoText}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-extrabold text-[#171D2A] sm:text-[20px]">
                {brand.name} E-Gift Card
              </h2>

              <span className="inline-flex items-center gap-1 rounded-md bg-[#DDF8E8] px-2 py-1 text-[10px] font-bold text-[#17633C]">
                <ShieldCheck size={12} />
                Official Issuer
              </span>
            </div>

            <p className="mt-1 text-[12px] leading-5 text-[#626A76]">
              {brandValidity[brand.id] || brand.validity}
              {" • "}
              100% Redeemable across eligible products and services.
            </p>
          </div>
        </div>

        <div className="ml-auto text-right">
          <p className="text-[10px] font-medium tracking-wide text-[#9299A5]">
            Partner Benefit
          </p>

          <p className="mt-1 flex items-center justify-end gap-1 text-[13px] font-bold text-[#17633C]">
            <Tag size={15} />
            3% Brand Discount
          </p>

          <p className="text-[12px] font-bold text-[#17633C]">
            Active
          </p>
        </div>
      </div>

      {/* Denomination Selection */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-extrabold text-[#202634]">
            1. Choose Voucher Denomination (₹)
          </h3>

          <span className="text-[12px] text-[#858B95]">
            Range: ₹100 – ₹50,000
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {denominations.map((item) => {
            const active =
              selectedAmount === item.amount &&
              customAmount === "";

            return (
              <button
                key={item.amount}
                type="button"
                onClick={() => {
                  setSelectedAmount(item.amount);
                  setCustomAmount("");
                }}
                className={`flex min-h-[54px] flex-col items-center justify-center rounded-lg border px-2 py-2 transition ${
                  active
                    ? "border-[2px] border-[#173B82] bg-[#F0F4FF]"
                    : "border border-[#D4D7DF] bg-[#F8F8FC] hover:border-[#9EAFD2]"
                }`}
              >
                <span className="text-[15px] font-extrabold text-[#26364D]">
                  {formatPrice(item.amount)}
                </span>

                <span className="mt-0.5 text-[10px] font-semibold text-[#16834B]">
                  {item.saving}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Amount and Quantity */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1fr]">

        {/* Custom Amount */}
        <div>
          <label
            htmlFor="custom-voucher-amount"
            className="mb-2 block text-[12px] font-semibold text-[#333D50]"
          >
            Or Enter Custom Denomination
          </label>

          <div className="flex h-[47px] items-center rounded-lg border border-[#CFCFD5] px-3 focus-within:border-[#173B82]">
            <span className="mr-3 text-[16px] font-bold text-[#687386]">
              ₹
            </span>

            <input
              id="custom-voucher-amount"
              type="text"
              inputMode="numeric"
              value={customAmount}
              onChange={(event) =>
                handleCustomAmount(event.target.value)
              }
              placeholder="Enter amount (₹100 - ₹50,000)"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-[#26364D] outline-none placeholder:font-normal placeholder:text-[#A5AAB3]"
            />

            <span className="text-[11px] text-[#9299A5]">
              INR
            </span>
          </div>

          {!customValid && (
            <p className="mt-2 text-[11px] text-red-600">
              Enter ₹100–₹50,000 in multiples of ₹50.
            </p>
          )}

          <p className="mt-2 text-[10px] text-[#9299A5]">
            Multiples of ₹50 recommended for smooth POS redemption
          </p>
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-2 block text-[12px] font-semibold text-[#333D50]">
            Quantity
          </label>

          <div className="flex h-[47px] max-w-[220px] items-center rounded-lg border border-[#D4D7DF]">
            <button
              type="button"
              disabled={quantity <= 1}
              onClick={() => handleQuantity(quantity - 1)}
              className="flex h-full w-10 items-center justify-center rounded-l-lg bg-[#F0F3FF] text-[#26364D] disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus size={16} />
            </button>

            <span className="flex-1 text-center text-[16px] font-bold text-[#202634]">
              {quantity}
            </span>

            <button
              type="button"
              disabled={quantity >= 10}
              onClick={() => handleQuantity(quantity + 1)}
              className="flex h-full w-10 items-center justify-center rounded-r-lg bg-[#F0F3FF] text-[#26364D] disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus size={16} />
            </button>
          </div>

          <p className="mt-2 text-[10px] text-[#9299A5]">
            Maximum 10 vouchers per transaction
          </p>
        </div>
      </div>

      {/* Calculation Breakdown */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9DCEB] bg-[#F0F1FF] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9F7DC] text-[#17633C]">
            <Wallet size={19} />
          </div>

          <div>
            <p className="text-[13px] font-extrabold text-[#202634]">
              Calculation Breakdown
            </p>

            <p className="text-[11px] text-[#626A76]">
              Instant Brand Discount + 1-Click UPI Cashback applied
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3 border-t border-[#C8CBE0] pt-2 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <div className="text-right">
            <p className="text-[10px] text-[#9299A5] line-through">
              MRP: {formatPrice(subtotal)}
            </p>

            <p className="text-[18px] font-extrabold text-[#123B82]">
              You Pay: {formatPrice(payable)}
            </p>
          </div>

          <span className="whitespace-nowrap rounded-md bg-[#CFF8D9] px-2 py-1 text-[11px] font-bold text-[#17633C]">
            Save {formatPrice(discount)}
          </span>
        </div>
      </div>

      {/* Redemption Instructions */}
      <div className="mt-5 border-t border-[#D9DCE3] pt-4">
        <button
          type="button"
          onClick={() => setShowRedemption((current) => !current)}
          className="flex w-full items-center justify-between gap-2 text-left"
          aria-expanded={showRedemption}
        >
          <span className="flex items-center gap-2 text-[14px] font-bold text-[#283142]">
            <Info size={16} className="text-[#777F8C]" />
            How to Redeem this {brand.name} E-Gift Card
          </span>

          {showRedemption ? (
            <ChevronUp size={17} className="text-[#777F8C]" />
          ) : (
            <ChevronDown size={17} className="text-[#777F8C]" />
          )}
        </button>

        {showRedemption && (
          <ol className="mt-3 space-y-1.5 pl-6 text-[12px] leading-5 text-[#626A76]">
            {redemptionSteps.map((step, index) => (
              <li key={index} className="list-decimal">
                {step}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
