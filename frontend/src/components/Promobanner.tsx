import { ShoppingCart, Landmark, CreditCard } from "lucide-react";

interface PromobannerProps {
  onNotify?: (message: string) => void;
}

export default function Promobanner({ onNotify }: PromobannerProps) {
  return (
    <section
      aria-label="Mega Festive Mahotsav offer"
      className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B2562] via-[#123072] to-[#1D408A] px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7 lg:px-8 lg:py-8"
    >
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/5 blur-2xl"
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left copy + CTAs */}
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#F59E0B] px-3 py-1 text-[10px] font-bold tracking-wide text-[#0B2562] uppercase sm:text-[11px]">
              Mega Festive Mahotsav
            </span>
            <span className="text-[11px] font-medium text-blue-100/90 sm:text-xs">
              Valid till 30 November
            </span>
          </div>

          <h2 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[32px]">
            Double Dhamaka: Mega E-Commerce Deals + Instant RuPay Cashbacks!
          </h2>

          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-blue-100/90 sm:text-sm">
            Get up to 70% off on top electronics, smartphones, and household
            essentials. Plus, earn an additional flat{" "}
            <strong className="font-bold text-[#FBBF24]">
              ₹750 instant cashback
            </strong>{" "}
            when you checkout with Bharat Pay UPI or Pre-Approved Credit.
          </p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => onNotify?.("Showing Deals of the Day")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-bold text-[#0B2562] transition-colors hover:bg-[#FBBF24] sm:w-auto sm:text-[13px]"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              Shop Deals of the Day
            </button>

            <button
              type="button"
              onClick={() => onNotify?.("Exploring Financial Offers")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:w-auto sm:text-[13px]"
            >
              <Landmark className="h-4 w-4 shrink-0" />
              Explore Financial Offers
            </button>
          </div>
        </div>

        {/* Right combo card */}
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md sm:p-5">
            <p className="text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
              Today&apos;s Exclusive Combo
            </p>

            <div className="mt-1.5 flex items-baseline justify-between gap-3">
              <h3 className="text-base font-bold text-white sm:text-lg">
                Smart LED TV 55&quot;
              </h3>
              <span className="shrink-0 text-lg font-extrabold text-[#FBBF24] sm:text-xl">
                ₹29,999
              </span>
            </div>

            <p className="mt-1 text-[11px] text-blue-100/80 sm:text-xs">
              Original MRP:{" "}
              <span className="line-through">₹54,999</span> • 45% Off
            </p>

            <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-white/15 bg-[#0A1F52]/55 px-3 py-2.5">
              <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
              <p className="text-[11px] leading-snug text-blue-50">
                EMI starts at ₹2,500/mo with 0% Downpayment on Bharat Pay
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
