
import { ShieldCheck } from "lucide-react";

export default function VoucherFooter() {
  return (
    <footer className="w-full border-t border-[#D9DCEC] bg-[#F0F2FF]">
      <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-12">

        {/* Main Footer Row */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_1.5fr]">

          {/* Brand Information */}
          <div className="max-w-[430px]">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#082F7C] text-white">
                <ShieldCheck size={19} />
              </div>

              <h2 className="text-[18px] font-extrabold text-[#123B82]">
                BharatPay Vouchers
              </h2>
            </div>

            <p className="mt-2 text-[13px] leading-5 text-[#50596B]">
              © 2025 Bharat Commerce & Pay. RBI & NPCI Compliant Digital
              Vouchers Hub. All rights reserved.
            </p>
          </div>

          {/* Footer Navigation */}
          <nav className="flex flex-wrap items-center justify-start gap-x-6 gap-y-3 text-[13px] text-[#50596B] lg:justify-end">
            <a
              href="#terms"
              className="transition hover:text-[#123B82]"
            >
              Terms of Service
            </a>

            <a
              href="#privacy"
              className="transition hover:text-[#123B82]"
            >
              Privacy Policy
            </a>

            <a
              href="#rbi-guidelines"
              className="font-semibold text-[#123B82] underline underline-offset-2"
            >
              RBI PPI Guidelines
            </a>

            <a
              href="#grievance"
              className="transition hover:text-[#123B82]"
            >
              Grievance Redressal
            </a>

            <a
              href="#helpline"
              className="transition hover:text-[#123B82]"
            >
              24×7 Helpline
            </a>

            <a
              href="#partner"
              className="transition hover:text-[#123B82]"
            >
              Partner With Us
            </a>
          </nav>
        </div>

        {/* Divider */}
        <div className="my-5 border-t border-[#D9DCEC]" />

        {/* Compliance Information */}
        <div className="flex flex-col items-start justify-between gap-4 text-[11px] text-[#626B7D] lg:flex-row lg:items-center">

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-bold text-[#50596B]">
              Regulated Payment Partner:
            </span>

            <span className="rounded bg-[#E5E9FA] px-2.5 py-1 font-mono text-[11px] text-[#303B55]">
              RBI PPI License #04/2021
            </span>

            <span className="rounded bg-[#E5E9FA] px-2.5 py-1 font-mono text-[11px] text-[#303B55]">
              NPCI BBPS Certified
            </span>
          </div>

          <p className="leading-5">
            Pan-India Helpline:{" "}
            <strong className="font-bold text-[#50596B]">
              1800-209-8800
            </strong>{" "}
            (Toll Free, 24×7 Multi-lingual Support)
          </p>
        </div>
      </div>
    </footer>
  );
}
