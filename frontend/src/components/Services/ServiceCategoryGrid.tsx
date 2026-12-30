import {
  BriefcaseBusiness,
  CreditCard,
  Plane,
  Tv,
  Zap,
} from "lucide-react";

const serviceCategories = [
  {
    title: "Credit Cards",
    badge: "12 Offers",
    detail: "Bank co-branded, lifetime free, instant limit up to ₹5L",
    note: "Zero Joining Fee",
    icon: CreditCard,
  },
  {
    title: "OTT Platforms",
    badge: "Save 25%",
    detail: "Hotstar, Netflix, SonyLIV, Zee5 combos in one pass",
    note: "Instant Codes",
    icon: Tv,
  },
  {
    title: "Recharges & Bill Pay",
    badge: "Active Hub",
    detail: "Prepaid, Postpaid & DTH with rewards",
    note: "5% Bharat Cashback",
    icon: Zap,
  },
  {
    title: "Buy Tickets (Airways)",
    badge: "10% Web Checkin",
    detail: "Domestic & international flights, zero cancellation fee",
    note: "From ₹3,800",
    icon: Plane,
  },
  {
    title: "Professional Services",
    badge: "GST Invoices",
    detail: "Enterprise Email, Cloud, Telephony, Virtual Numbers",
    note: "From ₹299/mo",
    icon: BriefcaseBusiness,
  },
] as const;

export type ServiceCategory = (typeof serviceCategories)[number]["title"];

type ServiceCategoryGridProps = {
  selectedCategory: ServiceCategory;
  onSelect: (category: ServiceCategory) => void;
};

export default function ServiceCategoryGrid({
  selectedCategory,
  onSelect,
}: ServiceCategoryGridProps) {
  return (
    <section
      aria-label="Digital service categories"
      className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5"
    >
      {serviceCategories.map(({ title, badge, detail, note, icon: Icon }) => {
        const active = selectedCategory === title;
        return (
          <button
            type="button"
            key={title}
            aria-pressed={active}
            onClick={() => onSelect(title)}
            className={`flex h-[112px] flex-col rounded-lg border p-2 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              active
                ? "border-blue-900 bg-[#173c82] text-white"
                : "border-slate-200 bg-white text-slate-800"
            }`}
          >
            <span className="flex items-center justify-between gap-1">
              <span
                className={`rounded p-1 ${
                  active ? "bg-white/15" : "bg-blue-50 text-blue-900"
                }`}
              >
                <Icon size={14} />
              </span>
              <span
                className={`rounded px-1 py-0.5 text-[7px] font-bold ${
                  active
                    ? "bg-amber-400 text-slate-900"
                    : "bg-blue-50 text-blue-800"
                }`}
              >
                {badge}
              </span>
            </span>
            <span className="mt-1 block text-[10px] font-extrabold leading-3">
              {title}
            </span>
            <span
              className={`mt-0.5 block text-[8px] leading-[10px] ${
                active ? "text-blue-100" : "text-slate-500"
              }`}
            >
              {detail}
            </span>
            <span
              className={`mt-auto block text-[8px] font-semibold leading-none ${
                active ? "text-emerald-200" : "text-amber-700"
              }`}
            >
              {note}
            </span>
          </button>
        );
      })}
    </section>
  );
}
