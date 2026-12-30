import { BrandSymbol } from "../BrandLogo";

export default function ServicesFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1320px] gap-5 px-4 py-5 sm:grid-cols-2 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <BrandSymbol />
            <strong className="text-[10px] text-blue-950">
              Bharat Commerce &amp; Pay
            </strong>
          </div>
          <p className="mt-2 text-[8px] leading-relaxed text-slate-600">
            Institutional reliability, doorstep convenience, and secure
            payment systems for 1.4 billion citizens across metros and emerging
            digital districts.
          </p>
          <p className="mt-2 text-[7px] text-slate-400">
            GSTIN: 07AAACB0000A1Z5 · BBPS Agent ID: BBPS-DL-004412
          </p>
        </div>
        <div>
          <h2 className="text-[9px] font-extrabold text-slate-800">
            Digital Offerings
          </h2>
          <p className="mt-2 text-[8px] leading-5 text-slate-600">
            E-Commerce &amp; E-Kart
            <br />
            Lending &amp; Credit Lines
            <br />
            UPI &amp; RuPay Payments
            <br />
            Insurance &amp; Investments
          </p>
        </div>
        <div>
          <h2 className="text-[9px] font-extrabold text-slate-800">
            Customer Helpline
          </h2>
          <p className="mt-2 text-[8px] leading-5 text-slate-600">
            24×7 Pan-India Toll Free: 1800-123-4567
            <br />
            Track Service Ticket
            <br />
            DTH &amp; Mobile Dispute Redressal
            <br />
            Whistleblower Policy
          </p>
        </div>
        <div>
          <h2 className="text-[9px] font-extrabold text-slate-800">
            Governance &amp; Trust
          </h2>
          <p className="mt-2 text-[8px] leading-5 text-slate-600">
            Security &amp; RBI Compliance
            <br />
            Terms of Service
            <br />
            Privacy Policy
            <br />
            Grievance Officer Contact
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[7px] text-slate-500 sm:px-6 lg:px-8">
          <span>
            © 2025 Bharat Commerce &amp; Pay. All rights reserved. Licensed by
            RBI as an Authorized Payment System Operator &amp; Certified
            Financial Services Partner.
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            All Systems Operational · ISO 27001 Certified
          </span>
        </div>
      </div>
    </footer>
  );
}
