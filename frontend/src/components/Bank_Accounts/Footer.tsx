import { Landmark } from "lucide-react";

const paymentLinks = [
  "Instant UPI Autopay",
  "Penny Drop Validation",
  "Merchant Settlement SLA",
  "RBI Master Directions",
];

const supportLinks = [
  "Grievance Redressal",
  "Track Refund Status",
  "Security Incident Response",
  "Toll-Free Helpline: 1800-200-8899",
];

const legalLinks = ["Privacy Policy", "Terms of Payouts", "RBI Ombudsman Notice"];

const Footer = () => {
  return (
    <footer className="mt-8 w-full border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1E3A8A]">
                <Landmark size={18} className="text-white" />
              </div>
              <h2 className="text-[17px] font-bold text-[#0F2A5F]">Bharat Commerce</h2>
            </div>
            <p className="max-w-[280px] text-[12px] leading-5 text-slate-500">
              Institutional reliability, doorstep commerce, and seamless payout
              rails for digital India. Built to support metropolitan and
              emerging district economies.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-[13px] font-bold text-slate-800">Payment Systems</h3>
            <div className="space-y-3 text-[12px] text-slate-500">
              {paymentLinks.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-[13px] font-bold text-slate-800">Customer Support</h3>
            <div className="space-y-3 text-[12px] text-slate-500">
              {supportLinks.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-[13px] font-bold text-slate-800">Regulatory Disclosures</h3>
            <p className="text-[12px] leading-5 text-slate-500">
              Bharat Commerce operates under Payment Settlement Systems Act
              standards and RBI Payout Guidelines. All transactions are
              monitored by certified nodal payment aggregators.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-5 md:flex-row md:items-center md:justify-between">
          <p className="text-[11px] text-slate-500">
            © 2024 Bharat Commerce Technologies Private Limited. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
            {legalLinks.map((item) => (
              <button key={item} type="button" className="hover:text-slate-700 hover:underline">
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;