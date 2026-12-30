import { ShieldCheck, Zap } from "lucide-react";

export default function ServicesIntro() {
  return (
    <section className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 flex items-center gap-1 text-[9px] font-extrabold tracking-[0.08em] text-amber-600">
          <Zap size={11} />
          INSTANT FULFILLMENT PORTAL
        </p>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Explore Digital Services &amp; Subscriptions
        </h1>
        <p className="mt-1 text-[10px] text-slate-600 sm:text-xs">
          Instant activation, guaranteed cashback via Bharat Pay UPI, and zero
          convenience fee.
        </p>
      </div>
      <div className="rounded-md border border-emerald-200 bg-white px-2.5 py-1.5 text-[9px] font-bold text-emerald-700">
        <ShieldCheck size={12} className="mr-1 inline" />
        100% NPCI &amp; BBPS Guaranteed
      </div>
    </section>
  );
}
