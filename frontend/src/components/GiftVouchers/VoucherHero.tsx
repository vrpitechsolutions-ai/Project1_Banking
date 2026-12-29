
import {
  Home,
  Zap,
  BadgeCheck,
  Clock3,
  ShieldCheck,
  Building2,
} from "lucide-react";

export default function VoucherHero() {
  return (
    <section className="w-full bg-[#F8F8FC] px-4 pb-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1360px]">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 py-5 text-[12px]">
          <a className="flex items-center gap-1.5 text-[#555B68] hover:text-[#173B82]">
            <Home size={13} strokeWidth={2} />
            Home
          </a>

          <span className="text-gray-400">›</span>

          <span className="text-[#555B68]">Services</span>

          <span className="text-gray-400">›</span>

          <span className="font-semibold text-[#173B82]">
            Gift Cards & Digital Vouchers
          </span>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-[17px] bg-gradient-to-r from-[#102F78] via-[#1D408B] to-[#1C3678] px-6 py-7 text-white sm:px-8 lg:min-h-[268px] lg:px-8 lg:py-8">

          <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">

            {/* Left Content */}
            <div className="max-w-[760px]">

              {/* Festive Badge */}
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FFFFFF2B] bg-[#FFFFFF14] px-3 py-1.5">

                <Zap
                  size={13}
                  fill="#E9B84C"
                  className="text-[#E9B84C]"
                />

                <span className="text-[11px] font-semibold tracking-[0.5px] text-[#F3DFAC]">
                  FESTIVE GIFTING SEASON 2024
                </span>
              </div>

              {/* Heading */}
              <h2 className="text-[27px] font-extrabold leading-[1.2] tracking-[-0.7px] sm:text-[32px] lg:text-[36px]">
                Instant Digital Gift Cards & E-Vouchers
              </h2>

              {/* Description */}
              <p className="mt-3 max-w-[700px] text-[14px] leading-[1.65] text-[#DCE7F8]">
                Flat up to{" "}
                <span className="font-bold text-[#FFE2A0]">
                  15% instant cashback
                </span>{" "}
                via UPI & Bharat Wallet. Instant email &amp;
                <br className="hidden sm:block" />
                SMS delivery with zero processing fees.
              </p>

              {/* Benefits */}
              <div className="mt-5 flex flex-wrap gap-2.5">

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.10] px-3 py-1.5">
                  <BadgeCheck size={14} className="text-[#75DDB8]" />
                  <span className="text-[11px] font-medium text-[#E5EDF9]">
                    100% Brand Authorised
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.10] px-3 py-1.5">
                  <Clock3 size={14} className="text-[#75DDB8]" />
                  <span className="text-[11px] font-medium text-[#E5EDF9]">
                    60-Second Instant Delivery
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.10] px-3 py-1.5">
                  <ShieldCheck size={14} className="text-[#75DDB8]" />
                  <span className="text-[11px] font-medium text-[#E5EDF9]">
                    RBI & NPCI Safe Checkout
                  </span>
                </div>

              </div>
            </div>

            {/* Corporate Bulk Deals */}
            <div className="w-full shrink-0 rounded-xl border border-white/20 bg-white/[0.09] p-5 backdrop-blur-sm lg:max-w-[280px]">

              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="text-[13px] text-[#DCE7F8]">
                  Corporate Bulk Deals
                </span>

                <span className="rounded bg-[#43B98A]/30 px-2 py-1 text-[10px] font-bold text-[#82E5B8]">
                  Tax Saving
                </span>
              </div>

              <h3 className="mt-3 text-[18px] font-bold">
                Need 50+ Vouchers?
              </h3>

              <p className="mt-1 text-[12px] leading-[1.5] text-[#D5E0F3]">
                Get customized branding, dedicated invoice GST credit, & extra 2.5% rebate.
              </p>

              <button
                type="button"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-3 text-[12px] font-bold text-[#173B82] transition hover:bg-[#EDF2FF]"
              >
                <Building2 size={15} />
                Bulk Corporate Orders
              </button>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
