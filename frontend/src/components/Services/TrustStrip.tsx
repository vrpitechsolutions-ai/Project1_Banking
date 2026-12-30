import {
  BadgeCheck,
  Headphones,
  IndianRupee,
  Plane,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

const trustItems: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  iconColor: string;
}[] = [
  {
    icon: BadgeCheck,
    title: "BBPS Certified",
    subtitle: "Bharat BillPay Direct Connect",
    iconColor: "text-[#173B82]",
  },
  {
    icon: IndianRupee,
    title: "NPCI UPI 2.0 Partner",
    subtitle: "Zero Failure Rate Gateway",
    iconColor: "text-[#173B82]",
  },
  {
    icon: Plane,
    title: "IATA Airline Partner",
    subtitle: "Direct GDS Flight Network",
    iconColor: "text-[#173B82]",
  },
  {
    icon: ShieldCheck,
    title: "RBI Authorized PPI",
    subtitle: "Safe Escrow Wallet System",
    iconColor: "text-[#173B82]",
  },
  {
    icon: Headphones,
    title: "1800-123-4567",
    subtitle: "24×7 Pan-India Toll Free",
    iconColor: "text-[#9A7A32]",
  },
];

export default function TrustStrip() {
  return (
    <section className="mt-5 grid grid-cols-2 gap-y-3 rounded-lg border border-slate-200 bg-white px-3 py-4 shadow-sm sm:grid-cols-5">
      {trustItems.map(({ icon: Icon, title, subtitle, iconColor }) => (
        <div
          key={title}
          className="flex items-center justify-center gap-2 border-slate-200 px-2 text-center sm:border-r last:border-r-0"
        >
          <Icon size={17} strokeWidth={2} className={`shrink-0 ${iconColor}`} />
          <span>
            <strong className="block text-[8px] text-slate-800">{title}</strong>
            <small className="block text-[7px] text-slate-500">{subtitle}</small>
          </span>
        </div>
      ))}
    </section>
  );
}
