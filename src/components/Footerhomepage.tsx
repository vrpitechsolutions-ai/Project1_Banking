import { Headset } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "E-Commerce & Retail",
    links: [
      "E-Commerce & E-Kart",
      "Mobiles & Tablets",
      "Home & Kitchen Appliances",
      "Doorstep Repair Services",
      "Gift Cards & Vouchers",
    ],
  },
  {
    title: "Fintech & Banking",
    links: [
      "Lending & Credit Lines",
      "UPI & RuPay Payments",
      "Insurance & Investments",
      "Fixed Deposit Marketplace",
      "24K Digital Gold SIP",
    ],
  },
  {
    title: "Governance & Trust",
    links: [
      "Security & RBI Compliance",
      "Terms of Service",
      "Privacy Policy",
      "Grievance Redressal Officer",
      "Fraud Reporting & Safety",
    ],
  },
];

export default function Footerhomepage() {
  return (
    <footer className="w-full border-t border-[#E2E8F0] bg-white text-[#334155]">
      <div className="mx-auto w-full px-4 py-8 sm:px-6 md:px-10 lg:w-[88%] lg:px-0 lg:py-10 xl:w-[85%] xl:max-w-[1180px]">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
          {/* Brand summary */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-5 w-7 shrink-0 items-center justify-center rounded bg-[#0B2562]"
              >
                <svg
                  viewBox="0 0 24 14"
                  fill="none"
                  className="h-3 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="2"
                    y="2"
                    width="10"
                    height="4"
                    rx="1.5"
                    fill="#FFFFFF"
                  />
                  <rect
                    x="12"
                    y="8"
                    width="10"
                    height="4"
                    rx="1.5"
                    fill="#F59E0B"
                  />
                </svg>
              </span>
              <span className="text-sm font-extrabold tracking-tight text-[#0B2562]">
                Bharat Commerce &amp; Pay
              </span>
            </div>

            <p className="mt-3 max-w-sm text-[11px] leading-relaxed text-[#64748B]">
              India&apos;s premier unified platform uniting doorstep e-commerce,
              express logistics via E-Kart, and next-generation RBI-regulated
              digital financial services, loans, and UPI wealth solutions.
            </p>

            <div className="mt-4 flex items-center gap-2 text-[11px] font-bold text-[#0B2562]">
              <Headset className="h-4 w-4 shrink-0" />
              <span>24×7 Pan-India Toll Free: 1800-123-4567</span>
            </div>
          </div>

          {/* Link columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="min-w-0">
              <h3 className="text-xs font-bold text-[#0F172A]">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((label) => (
                  <li key={label}>
                    <a
                      href="#top"
                      onClick={(e) => e.preventDefault()}
                      className="text-[11px] text-[#64748B] transition-colors hover:text-[#0B2562]"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom legal strip */}
        <div className="mt-8 flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 text-[10px] text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed">
            © 2025 Bharat Commerce &amp; Pay. All rights reserved. Licensed by
            RBI as an Authorized Payment System Operator &amp; Certified
            Financial Services Partner.
          </p>

          <div className="flex flex-wrap items-center gap-4 font-semibold text-[#475569]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-3.5 w-3.5 shrink-0"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 1.75L3.5 4.25V9.1C3.5 13.35 6.27 17.28 10 18.25C13.73 17.28 16.5 13.35 16.5 9.1V4.25L10 1.75Z"
                  fill="#166534"
                />
                <path
                  d="M7.25 10.1L9.1 11.95L12.85 8.15"
                  stroke="#FFFFFF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              NPCI RuPay Certified
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-3.5 w-3.5 shrink-0"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.5 8.5V6.5C6.5 4.57 8.07 3 10 3C11.93 3 13.5 4.57 13.5 6.5V8.5"
                  stroke="#166534"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <rect
                  x="4"
                  y="8.25"
                  width="12"
                  height="9"
                  rx="2"
                  fill="#166534"
                />
                <circle cx="10" cy="12.2" r="1.2" fill="#FFFFFF" />
                <path
                  d="M10 12.8V14.7"
                  stroke="#FFFFFF"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
              256-Bit SSL Encrypted
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
