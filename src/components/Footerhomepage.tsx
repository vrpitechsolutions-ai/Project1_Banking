 
import React from "react";
import {
  ShieldCheck,
  LockKeyhole,
  CreditCard,
  Truck,
  ShieldAlert,
  Headset,
} from "lucide-react";
 
const trustItems = [
  {
    icon: ShieldCheck,
    title: "RBI Authorized PPI",
    description: "License PP-1029/2022",
  },
  {
    icon: LockKeyhole,
    title: "256-Bit Bank Grade SSL",
    description: "PCI-DSS Level 1 Certified",
  },
  {
    icon: CreditCard,
    title: "RuPay & NPCI Partner",
    description: "100% Secure UPI Infrastructure",
  },
  {
    icon: Truck,
    title: "Pan-India E-Kart",
    description: "19,000+ Pincodes Serviced",
  },
  {
    icon: ShieldAlert,
    title: "Zero Fraud Liability",
    description: "Instant Money Protection Guarantee",
  },
];
 
const footerSections = [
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
 
const Footer: React.FC = () => {
  return (
    <>
      <footer className="w-full bg-white font-sans text-gray-700">
 
        {/* REPAIR BANNER */}
        <section className="mx-auto my-6 flex w-full max-w-[1280px] flex-wrap items-center gap-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
 
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#173f87] text-xl text-white">
            🧰
          </div>
 
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold">
              Doorstep Appliances Repair & Service
            </h3>
 
            <p className="mt-1 text-[10px] text-slate-500">
              Verified technicians at your home within 2 hours. 30-day
              service guarantee.
            </p>
          </div>
 
          <button
            onClick={() => alert("Repair booking demo")}
            className="rounded bg-[#173f87] px-4 py-3 text-xs font-semibold text-white"
          >
            Book Service Now
          </button>
 
        </section>
 
        {/* TRUST AND CERTIFICATION */}
        <div className="mx-auto max-w-[1280px] px-5 py-5">
 
          <div className="grid grid-cols-2 gap-5 rounded-lg border border-gray-300 px-4 py-6 text-center sm:grid-cols-3 lg:grid-cols-5">
 
            {trustItems.map((item) => {
              const Icon = item.icon;
 
              return (
                <div
                  key={item.title}
                  className="flex flex-col items-center justify-center"
                >
                  <Icon
                    size={23}
                    strokeWidth={2}
                    className="mb-3 text-[#263b61]"
                  />
 
                  <h3 className="text-xs font-bold text-[#263b61]">
                    {item.title}
                  </h3>
 
                  <p className="mt-1 text-[10px] text-gray-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
 
          </div>
        </div>
 
        {/* MAIN FOOTER CONTENT */}
        <div className="mx-auto max-w-[1280px] border-y border-[#D9E1EF]">
 
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-10">
 
            {/* COMPANY DETAILS */}
            <div>
 
              <h2 className="mb-4 text-xl font-bold text-[#263b61]">
                ▪ Bharat Commerce & Pay
              </h2>
 
              <p className="max-w-[440px] text-[13px] leading-[1.7] text-gray-600">
                India's premier unified platform uniting doorstep
                e-commerce, express logistics via E-Kart, and
                next-generation RBI-regulated digital financial
                services, loans, and UPI wealth solutions.
              </p>
 
              {/* CONTACT NUMBER */}
              <div className="mt-5 flex items-center gap-2">
 
                <Headset
                  size={18}
                  className="shrink-0 text-[#263b61]"
                />
 
                <p className="text-xs font-bold text-[#263b61]">
                  24×7 Pan-India Toll Free: 1800-123-4567
                </p>
 
              </div>
 
            </div>
 
            {/* FOOTER LINK COLUMNS */}
            {footerSections.map((section) => (
 
              <div key={section.title}>
 
                <h3 className="mb-4 text-sm font-bold text-[#303b4d]">
                  {section.title}
                </h3>
 
                <ul className="space-y-[10px]">
 
                  {section.links.map((link) => (
 
                    <li key={link}>
 
                      <a
                        href="#"
                        className="text-xs text-gray-600 transition-colors duration-200 hover:text-blue-600"
                      >
                        {link}
                      </a>
 
                    </li>
 
                  ))}
 
                </ul>
 
              </div>
 
            ))}
 
          </div>
 
          {/* COPYRIGHT AND SECURITY */}
          <div className="border-t border-gray-200">
 
            <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-6 py-4 md:flex-row md:items-center">
 
              <p className="text-[11px] leading-5 text-gray-500">
                © 2025 Bharat Commerce & Pay. All rights reserved.
                Licensed by RBI as an Authorized Payment System Operator
                & Certified Financial Services Partner.
              </p>
 
              {/* SECURITY BADGES */}
              <div className="flex flex-wrap items-center gap-5">
 
                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-600">
 
                  <ShieldCheck
                    size={14}
                    className="text-[#263b61]"
                  />
 
                  NPCI RuPay Certified
 
                </span>
 
                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-600">
 
                  <LockKeyhole
                    size={14}
                    className="text-[#263b61]"
                  />
 
                  256-Bit SSL Encrypted
 
                </span>
 
              </div>
 
            </div>
 
          </div>
 
        </div>
 
      </footer>
    </>
  );
};
 
export default Footer;
 
 