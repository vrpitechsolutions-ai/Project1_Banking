import { useState } from "react";
import {
  SiAirindia,
  SiAirtel,
  SiGoogle,
  SiJio,
  SiTata,
} from "react-icons/si";

const bundleFilters = [
  "All Offers",
  "84/90 Days",
  "2GB/Day + 5G",
  "OTT Included",
] as const;
type BundleFilter = (typeof bundleFilters)[number];

const packCards = [
  {
    logo: SiJio,
    name: "Jio True 5G ₹749 Pack",
    description: "90 Days · 2GB/Day + 5G · Free OTT App Access",
    detail: "Unlimited Calls · 100 SMS/Day · Pan-India National Roaming",
    features: [
      ["Validity", "90 Days"],
      ["Data Benefit", "2GB/Day + 5G"],
      ["OTT Included", "JioCinema + Music"],
    ],
    price: 749,
    label: "Most Popular · 5% Bharat Pay Cashback",
    action: "Select & Buy Now",
    color: "blue",
  },
  {
    logo: SiAirtel,
    name: "Airtel Mega OTT Combo ₹999",
    description: "84 Days · 2.5GB/Day · Disney+ Hotstar",
    detail: "Hotstar & 5G Data · True Unlimited Voice · Free Wynk Music",
    features: [
      ["Validity", "84 Days"],
      ["Data Benefit", "2.5GB/Day"],
      ["OTT Included", "Disney+ Hotstar 3M"],
    ],
    price: 999,
    label: "Hot Bundle · Save ₹150",
    action: "Select & Buy Now",
    color: "red",
  },
  {
    logo: SiTata,
    name: "Tata Play Mega Sports HD Pack ₹450/mo",
    description: "30 Days · 1080i Dolby HD · Binge Mobile Pass",
    detail: "120+ Channels · 4K HD Sports · Star & Sony Networks Included",
    features: [
      ["Billing", "30 Days"],
      ["HD Quality", "1080i Dolby"],
      ["Free Addon", "Binge Mobile Pass"],
    ],
    price: 450,
    label: "Instant ₹75 UPI Cashback",
    action: "Select & Buy Now",
    color: "indigo",
  },
];

const extraServices = [
  {
    logo: SiAirindia,
    logoColor: "text-[#B4142D]",
    name: "Air India AI-805 Flight Ticket (DEL → BOM)",
    detail: "Non-stop 2h 10m · Free 15kg Check-in · Corporate Comfort Meal",
    price: 4190,
    originalPrice: 4590,
    badge: "Zero Convenience Fee via UPI",
    action: "Book Flight",
    times: [
      { time: "06:00", place: "DEL (T1)" },
      { time: "08:10", place: "BOM (T2)" },
    ],
    footnote: "Non-stop · 2h 10m · Free 15kg check-in",
  },
  {
    logo: SiGoogle,
    logoColor: "text-[#4285F4]",
    name: "Google Workspace + Indian Virtual IVR",
    detail: "Professional domain email · Dial-in/Mumbai virtual IVR hotline",
    price: 299,
    suffix: "/mo",
    badge: "GST Invoice Ready",
    action: "Subscribe Now",
    facts: [
      ["Cloud Storage", "30GB Pooled"],
      ["IVR Calls", "Unlimited In"],
      ["Compliance", "18% ITC Claim"],
    ],
  },
];

type RecommendedBundlesProps = {
  selectedPack: string;
  onSelectPack: (name: string, price: number, description: string) => void;
  onServiceAction: (name: string, price: number, description: string) => void;
};

export default function RecommendedBundles({
  selectedPack,
  onSelectPack,
  onServiceAction,
}: RecommendedBundlesProps) {
  const [activeFilter, setActiveFilter] = useState<BundleFilter>("All Offers");
  const visiblePacks = packCards.filter((pack) => {
    if (activeFilter === "All Offers") return true;
    if (activeFilter === "84/90 Days") {
      return pack.features.some(
        ([label, value]) => label === "Validity" && /84|90/.test(value),
      );
    }
    if (activeFilter === "2GB/Day + 5G") {
      return pack.features.some(
        ([label, value]) =>
          label === "Data Benefit" && /2(?:\.5)?GB\/Day/.test(value),
      );
    }
    return pack.features.some(([label]) => label === "OTT Included");
  });
  const visibleServices =
    activeFilter === "All Offers" ? extraServices : [];

  return (
    <section className="mt-4">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            Curated Digital Bundles &amp; Recommended Plans
          </h2>
          <p className="text-[8px] text-slate-500">
            Selected specifically for Delhi NCR Circle · Instant Activation
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[8px]">
          {bundleFilters.map((filter) => (
            <button
              type="button"
              key={filter}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-2 py-1 ${
                activeFilter === filter
                  ? "bg-blue-900 font-bold text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {visiblePacks.map((pack) => {
          const selected = selectedPack === pack.name;
          const Logo = pack.logo;
          return (
            <button
              type="button"
              key={pack.name}
              aria-pressed={selected}
              onClick={() =>
                onSelectPack(pack.name, pack.price, pack.description)
              }
              className={`block min-h-[100px] w-full rounded-lg border bg-white p-2 text-left shadow-sm transition hover:border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:h-[100px] ${
                selected ? "border-blue-900 ring-1 ring-blue-100" : "border-slate-200"
              }`}
            >
              <div className="flex h-full items-center gap-1.5">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[8px] font-extrabold ${
                    pack.color === "red"
                      ? "bg-red-50 text-red-700"
                      : pack.color === "indigo"
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-blue-50 text-blue-900"
                  }`}
                  aria-label={`${pack.name} logo`}
                  role="img"
                >
                  <Logo size={13} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-extrabold text-slate-900">
                      {pack.name}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[7px] font-bold ${
                        selected
                          ? "bg-amber-100 text-amber-900"
                          : "bg-blue-50 text-blue-800"
                      }`}
                    >
                      {pack.label}
                    </span>
                  </span>
                  <span className="mt-px block text-[8px] text-slate-500">
                    {pack.detail}
                  </span>
                  <span className="mt-1.5 grid grid-cols-3 gap-1">
                    {pack.features.map(([label, value]) => (
                      <span key={label} className="rounded bg-slate-50 px-1.5 py-0.5">
                        <span className="block text-[7px] text-slate-500">{label}</span>
                        <span className="block text-[8px] font-bold text-slate-800">
                          {value}
                        </span>
                      </span>
                    ))}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-[14px] font-extrabold text-blue-900">
                    ₹{pack.price}
                  </span>
                  <span className="block text-[7px] text-slate-500">
                    ₹{(pack.price / 90).toFixed(2)}/day active
                  </span>
                  <span
                    className={`mt-0.5 block rounded px-1.5 py-0.5 text-[8px] font-bold ${
                      selected
                        ? "bg-blue-900 text-white"
                        : "border border-slate-300 text-slate-600"
                    }`}
                  >
                    {selected ? "✓ Selected" : pack.action}
                  </span>
                </span>
              </div>
            </button>
          );
        })}

        {visibleServices.map((item) => {
          const selected = selectedPack === item.name;
          const Logo = item.logo;
          return (
            <article
              key={item.name}
              className="relative flex min-h-[100px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-2 pt-6 shadow-sm sm:h-[100px]"
            >
              <span
                className={`flex shrink-0 items-center justify-center rounded bg-slate-50 ${
                  "facts" in item || "times" in item ? "h-5 w-5" : "h-6 w-6"
                }`}
                aria-label={`${item.name} logo`}
                role="img"
              >
                <Logo
                  size={14}
                  aria-hidden="true"
                  className={"logoColor" in item ? item.logoColor : "text-[#B4142D]"}
                />
              </span>
              <span className="absolute right-2 top-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[7px] font-bold text-emerald-800">
                {item.badge}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1">
                  <strong className="text-[9px] text-slate-900">{item.name}</strong>
                </span>
                <span
                  className={`block text-[8px] text-slate-500 ${
                    "facts" in item ? "mt-px" : "mt-0.5"
                  }`}
                >
                  {item.detail}
                </span>
                {"times" in item && (
                  <span className="mt-1.5 flex items-center gap-2">
                    {item.times?.map((flightTime) => (
                      <span
                        key={flightTime.place}
                        className="rounded bg-slate-50 px-1.5 py-0.5"
                      >
                        <strong className="block text-[10px] text-slate-900">
                          {flightTime.time}
                        </strong>
                        <small className="text-[7px] text-slate-500">
                          {flightTime.place}
                        </small>
                      </span>
                    ))}
                    <small className="text-[7px] text-slate-500">
                      {item.footnote}
                    </small>
                  </span>
                )}
                {"facts" in item && (
                  <span className="mt-1.5 grid grid-cols-3 gap-1">
                    {item.facts?.map(([label, value]) => (
                      <span key={label} className="rounded bg-slate-50 px-1.5 py-0.5">
                        <small className="block text-[7px] text-slate-500">
                          {label}
                        </small>
                        <strong className="block text-[8px] text-slate-800">
                          {value}
                        </strong>
                      </span>
                    ))}
                  </span>
                )}
              </span>
              <span className="text-right">
                {"originalPrice" in item && (
                  <span className="block text-[7px] text-slate-400 line-through">
                    ₹{item.originalPrice}
                  </span>
                )}
                <span
                  className={`block whitespace-nowrap font-extrabold text-slate-900 ${
                    "facts" in item || "times" in item
                      ? "text-[13px]"
                      : "text-[14px]"
                  }`}
                >
                  ₹{item.price}
                  {"suffix" in item && <small className="text-[8px]">{item.suffix}</small>}
                </span>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onServiceAction(item.name, item.price, item.detail)}
                  className={`rounded border text-[8px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    "facts" in item || "times" in item
                      ? "px-1.5 py-0.5"
                      : "px-2 py-1"
                  } ${
                    selected
                      ? "border-blue-900 bg-blue-900 text-white"
                      : "border-slate-300 text-slate-700"
                  }`}
                >
                  {selected ? "Selected" : item.action}
                </button>
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
