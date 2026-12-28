import { BadgeCheck, ShieldCheck, ShieldHalf, LockKeyhole } from "lucide-react";

const items = [
  {
    icon: BadgeCheck,
    color: "text-[#173f8a]",
    title: "NPCI Certified",
    subtitle: "Direct NACH/IMPS Switch",
  },
  {
    icon: ShieldCheck,
    color: "text-green-700",
    title: "RBI Compliant",
    subtitle: "Instant Penny Drop verification",
  },
  {
    icon: LockKeyhole,
    color: "text-[#173f8a]",
    title: "256-Bit SSL",
    subtitle: "Bank-grade end-to-end security",
  },
  {
    icon: ShieldHalf,
    color: "text-slate-700",
    title: "Zero PIN Storage",
    subtitle: "We never store OTPs or PINs",
  },
];

const TrustStrip = () => {
  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, color, title, subtitle }) => (
          <div key={title} className="flex items-center gap-2">
            <Icon size={18} className={"shrink-0 " + color} />
            <div>
              <p className="text-[12px] font-bold text-slate-800">{title}</p>
              <p className="text-[11px] leading-4 text-slate-500">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrustStrip;