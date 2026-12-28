import {
  BadgeCheck,
  Headset,
  IndianRupee,
  Plane,
  ShieldCheck,
} from "lucide-react";

const partners = [
  {
    icon: <BadgeCheck aria-hidden="true" />,
    brand: "bbps",
    title: "BBPS Certified",
    description: "Bharat BillPay Direct Connect",
  },
  {
    icon: <IndianRupee aria-hidden="true" />,
    brand: "upi",
    title: "NPCI UPI 2.0 Partner",
    description: "Zero Failure Rate Gateway",
  },
  {
    icon: <Plane aria-hidden="true" />,
    brand: "iata",
    title: "IATA Airline Partner",
    description: "Direct GDS Flight Inventory",
  },
  {
    icon: <ShieldCheck aria-hidden="true" />,
    brand: "rbi",
    title: "RBI Authorized PPI",
    description: "Safe Escrow Wallet System",
  },
  {
    icon: <Headset aria-hidden="true" />,
    brand: "support",
    title: "1800-123-4567",
    description: "24x7 Pan-India Toll Free",
  },
];

export default function TrustBar() {
  return (
    <section className="trust-bar" aria-label="Trust and payment partners">
      {partners.map(({ icon, brand, title, description }) => (
        <div className="trust-item" key={title}>
          <span className={`trust-brand-mark trust-brand-mark-${brand}`}>
            {icon}
          </span>
          <b>{title}</b>
          <small>{description}</small>
        </div>
      ))}
    </section>
  );
}
