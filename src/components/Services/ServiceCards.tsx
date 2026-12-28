import {
  ArrowRight,
  BriefcaseBusiness,
  CreditCard,
  Plane,
  Smartphone,
  Tv,
} from "lucide-react";
import { useState } from "react";
import type { ServiceCategory } from "./RechargeForm";

const services = [
  {
    icon: CreditCard,
    title: "Credit Cards",
    category: undefined,
    description: "Bank co-branded, lifetime free, instant limit up to ₹5L.",
    offer: "12 Offers",
    footer: "Zero Joining Fee"
  },
  {
    icon: Tv,
    title: "OTT Platforms",
    category: "OTT & Entertainment" as const,
    description: "Hotstar, Netflix, SonyLIV, Zee5 combos in one pass.",
    offer: "Save 25%",
    footer: "Instant Codes"
  },
  {
    icon: Smartphone,
    title: "Recharges & Bill Pay",
    category: "Mobile & DTH Recharge" as const,
    description: "Prepaid, Postpaid & DTH with 100% instant bill receipts.",
    offer: "Active Hub",
    footer: "5% Bharat Cashback"
  },
  {
    icon: Plane,
    title: "Buy Tickets (Airways)",
    category: "Domestic & International Airways" as const,
    description: "Domestic & international flights, zero cancellation fee.",
    offer: "₹0 Web Checkin",
    footer: "From ₹3,899"
  },
  {
    icon: BriefcaseBusiness,
    title: "Professional Services",
    category: "Enterprise Telephone & Email" as const,
    description: "Enterprise Email, Cloud Telephony, Virtual Numbers.",
    offer: "GST Invoiced",
    footer: "From ₹299/mo"
  }
];

type ServiceCardsProps = {
  onServiceSelect: (category?: ServiceCategory) => void;
};

export default function ServiceCards({ onServiceSelect }: ServiceCardsProps) {
  const [selectedService, setSelectedService] = useState(
    "Recharges & Bill Pay"
  );

  return (
    <section className="service-grid" id="services">
      {services.map((service) => (
        <button
          type="button"
          className={`service-card ${selectedService === service.title ? "featured" : ""}`}
          key={service.title}
          aria-pressed={selectedService === service.title}
          onClick={() => {
            setSelectedService(service.title);
            onServiceSelect(service.category);
          }}
        >
          <div className="service-top">
            <span className="service-icon">
              <service.icon size={14} aria-hidden="true" />
            </span>
            <span className="offer">{service.offer}</span>
          </div>

          <h3>{service.title}</h3>
          <p>{service.description}</p>

          <div className="service-footer">
            <b>{service.footer}</b>
            <ArrowRight size={11} aria-hidden="true" />
          </div>
        </button>
      ))}
    </section>
  );
}
