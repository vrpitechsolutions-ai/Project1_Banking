import { useState } from "react";
import { Landmark, ShieldCheck } from "lucide-react";

interface WealthhubProps {
  onNotify?: (message: string) => void;
}

const GOLD_SIP_AMOUNTS = [100, 500, 1000] as const;

export default function Wealthhub({ onNotify }: WealthhubProps) {
  const [selectedSip, setSelectedSip] = useState<number>(100);

  return (
    <section id="wealth-hub" className="flex min-w-0 flex-col gap-3.5">
      {/* Header row aligned with E-Kart & Top Product Deals */}
      <div className="flex min-h-6 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Landmark className="h-4 w-4 shrink-0 text-[#0B2562]" />
          <h2 className="truncate text-sm font-bold text-[#0F172A] sm:text-base">
            Fintech &amp; Wealth Hub
          </h2>
        </div>

        <span className="inline-flex shrink-0 items-center rounded-full border border-[#BBF7D0] bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
          RBI Regulated
        </span>
      </div>

      {/* Compact stacked cards matching Figma height */}
      <div className="flex flex-col gap-3.5">
        {/* Card 1: Personal Cash Loan */}
        <article className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#1D4ED8] uppercase">
              Pre-Approved Offer
            </span>
            <span className="text-[10px] font-medium text-[#64748B]">
              Instant Disbursal
            </span>
          </div>

          <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
            Personal Cash Loan
          </h3>

          <p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B2562] sm:text-[22px]">
            ₹2,50,000
          </p>

          <dl className="mt-2.5 space-y-1 text-[11px]">
            <div className="flex items-start justify-between gap-2">
              <dt className="shrink-0 text-[#64748B]">Monthly EMI</dt>
              <dd className="text-right font-semibold text-[#0F172A]">
                ₹4,120 / month
              </dd>
            </div>
            <div className="flex items-start justify-between gap-2">
              <dt className="shrink-0 text-[#64748B]">Interest Rate:</dt>
              <dd className="text-right font-semibold text-[#15803D]">
                10.49% p.a. (Special rate)
              </dd>
            </div>
            <div className="flex items-start justify-between gap-2">
              <dt className="shrink-0 text-[#64748B]">Disbursal Time:</dt>
              <dd className="text-right font-semibold text-[#0F172A]">
                &lt; 3 Minutes into Account
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() =>
              onNotify?.("Instant Loan application initiated (UI preview)")
            }
            className="mt-3 w-full rounded-lg bg-[#0B2562] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13327D]"
          >
            Claim Instant Loan
          </button>
        </article>

        {/* Card 2: Bank Fixed Deposits */}
        <article className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#B45309] uppercase">
              High-Yield Savings
            </span>
            <span className="text-[10px] font-semibold text-[#15803D]">
              DICGC Insured ₹5 Lakh
            </span>
          </div>

          <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
            Bank Fixed Deposits
          </h3>

          <p className="mt-0.5 text-[11px] text-[#64748B]">
            Partnered with SBI, HDFC Bank, ICICI &amp; Shivalik SFB
          </p>

          <div className="mt-2.5 grid grid-cols-2 divide-x divide-[#CBD5E1]/80 rounded-lg border border-[#E2E8F0] bg-[#F4F7FC] px-2.5 py-2 sm:px-3">
            <div className="min-w-0 pr-2.5 sm:pr-3">
              <p className="text-[10px] font-medium text-[#64748B]">
                General Citizens
              </p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-extrabold text-[#0B2562] sm:text-base">
                8.50%{" "}
                <span className="text-[10px] font-semibold text-[#64748B]">
                  p.a.
                </span>
              </p>
            </div>
            <div className="min-w-0 pl-2.5 sm:pl-3">
              <p className="text-[10px] font-medium text-[#64748B]">
                Senior Citizens
              </p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-extrabold text-[#D97706] sm:text-base">
                9.05%{" "}
                <span className="text-[10px] font-semibold text-[#64748B]">
                  p.a.
                </span>
              </p>
            </div>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#64748B]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B2562]" />
            Zero Paperwork • Open in 60 seconds with Aadhaar
          </p>

          <button
            type="button"
            onClick={() =>
              onNotify?.("Opening FD returns calculator (UI preview)")
            }
            className="mt-2.5 w-full rounded-lg border border-[#C7D7FE] bg-[#EFF4FF] px-4 py-2 text-xs font-semibold text-[#0B2562] transition-colors hover:bg-[#E0E9FF]"
          >
            Calculate Returns &amp; Invest
          </button>
        </article>

        {/* Card 3: Start Gold SIP */}
        <article className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#B45309] uppercase">
              24K 99.9% Pure
            </span>
            <span className="text-[10px] font-medium text-[#64748B]">
              MMTC-PAMP Certified
            </span>
          </div>

          <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
            Start Gold SIP
          </h3>

          <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
            Start daily or monthly wealth accumulation from as low as ₹10.
          </p>

          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {GOLD_SIP_AMOUNTS.map((amt) => {
              const isActive = selectedSip === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedSip(amt)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-bold transition-colors ${
                    isActive
                      ? "border-[#0B2562] bg-[#EFF4FF] text-[#0B2562]"
                      : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0B2562]/50"
                  }`}
                >
                  ₹{amt.toLocaleString("en-IN")}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              onNotify?.(
                `Starting ₹${selectedSip.toLocaleString("en-IN")} Daily Gold SIP (UI preview)`
              )
            }
            className="mt-3 w-full rounded-lg bg-[#0B2562] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13327D]"
          >
            Start Daily AutoPay SIP
          </button>
        </article>
      </div>
    </section>
  );
}
