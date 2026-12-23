import {
  BadgeCheck,
  FileCheck2,
  Headset,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

const trustItems = [
  {
    title: "Verified Seller Guarantee",
    description: "Seller verification information depends on the platform.",
    icon: ShieldCheck,
    tone: "text-[#153579]",
  },
  {
    title: "GST Invoices Guaranteed",
    description: "Invoice availability is subject to seller and order terms.",
    icon: FileCheck2,
    tone: "text-emerald-800",
  },
  {
    title: "Prompt SLA Escalation",
    description: "Escalation timings require a connected support provider.",
    icon: LockKeyhole,
    tone: "text-amber-700",
  },
];

function ProfileTrustFooter() {
  return (
    <>
      <section
        aria-label="Trust information"
        className="mx-auto grid max-w-[1360px] gap-3 px-3 pb-3 sm:px-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-7 xl:grid-cols-[340px_minmax(0,1fr)]"
      >
        <div className="hidden lg:block" aria-hidden="true" />
        <div className="grid gap-2 sm:grid-cols-3 lg:col-start-2">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex min-w-0 items-start gap-2 rounded-lg border border-[#d4d8e6] bg-white p-2.5"
              >
                <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${item.tone}`} />
                <div>
                  <h2 className="text-[9px] font-bold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-[8px] leading-[10px] text-slate-500">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="mx-1 w-auto border-t border-[#d4d8e6] bg-[#f0f2ff] text-[#243145]">
        <div className="mx-auto grid min-h-[82px] w-full grid-cols-[88px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-6 py-3 md:grid-cols-[86px_minmax(200px,326px)_minmax(300px,360px)] md:gap-x-[14px] md:py-2">
          <div className="text-[13px] font-bold leading-[16px] text-[#082f83]">
            Bharat
            <br />
            Commerce
          </div>

          <p className="min-w-0 border-l border-[#9299aa] pl-3 text-[8px] leading-[11px] text-slate-600">
            © 2024 Bharat Commerce India Private Limited. All Rights Reserved.
            <br />
            GST Invoices Guaranteed.
          </p>

          <div className="col-span-2 grid grid-cols-2 gap-x-3 gap-y-2 text-[8px] font-medium leading-3 text-slate-700 md:col-span-1 md:grid-cols-3 md:gap-x-3">
            <span className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap">
              <BadgeCheck className="h-2.5 w-2.5 shrink-0 text-emerald-700" />
              100% Secure Payments
            </span>
            <a
              href="tel:18002008899"
              className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap hover:text-[#153579]"
            >
              <Headset className="h-2.5 w-2.5 shrink-0 text-[#153579]" />
              24×7 Customer Support
            </a>
            <span className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap">
              <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-[#153579]" />
              Verified Seller Guarantee
            </span>
            <span className="whitespace-nowrap">UPI &amp; RuPay Accepted</span>
            <a href="#terms" className="whitespace-nowrap hover:text-[#153579]">
              Terms of Use
            </a>
            <a href="#privacy" className="whitespace-nowrap hover:text-[#153579]">
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default ProfileTrustFooter;
