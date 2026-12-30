import { useState, type FormEvent } from "react";
import {
  BadgePercent,
  BriefcaseBusiness,
  ChevronDown,
  Plane,
  Smartphone,
  Tv,
} from "lucide-react";
import { SiAirtel, SiJio } from "react-icons/si";

export type RechargeTab =
  | "Mobile & DTH"
  | "Flights"
  | "OTT & Entertainment"
  | "Enterprise";

const tabs = [
  ["Mobile & DTH", "Mobile & DTH Recharge", Smartphone],
  ["Flights", "Domestic & International Airways", Plane],
  ["OTT & Entertainment", "OTT & Entertainment", Tv],
  ["Enterprise", "Enterprise Telephone & Email", BriefcaseBusiness],
] as const;

const circleOptions = [
  "Delhi NCR",
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Maharashtra",
];

const airports = [
  ["DEL", "Delhi (DEL)"],
  ["BOM", "Mumbai (BOM)"],
  ["BLR", "Bengaluru (BLR)"],
  ["HYD", "Hyderabad (HYD)"],
  ["MAA", "Chennai (MAA)"],
] as const;

const connectionTypes = [
  "Mobile Prepaid",
  "Mobile Postpaid",
  "DTH Satellite",
] as const;

const quickPacks = [
  {
    name: "Hero 5G Unlimited",
    amount: 749,
    description: "90 Days · 2GB/Day + 5G · Free OTT App Access",
  },
  {
    name: "True 1.5GB/day",
    amount: 299,
    description: "28 Days · 1.5GB/day · Unlimited Calls",
  },
  {
    name: "Annual Value Pack",
    amount: 2999,
    description: "365 Days · Unlimited Calls · Annual validity",
  },
  {
    name: "Data Booster",
    amount: 181,
    description: "30 Days · Extra high-speed data",
  },
  {
    name: "International Roaming",
    amount: 1101,
    description: "7 Days · International roaming pack",
  },
] as const;

type RechargeFormProps = {
  activeTab: RechargeTab;
  mobile: string;
  operator: string;
  circle: string;
  amount: string;
  promo: string;
  promoApplied: boolean;
  onTabChange: (tab: RechargeTab) => void;
  onMobileChange: (value: string) => void;
  onOperatorChange: (value: string) => void;
  onCircleChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onPromoChange: (value: string) => void;
  onApplyPromo: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onQuickPackSelect: (name: string, amount: number, description: string) => void;
  onContactSelect: () => void;
  onAutoDetect: () => void;
};

export default function RechargeForm({
  activeTab,
  mobile,
  operator,
  circle,
  amount,
  promo,
  promoApplied,
  onTabChange,
  onMobileChange,
  onOperatorChange,
  onCircleChange,
  onAmountChange,
  onPromoChange,
  onApplyPromo,
  onSubmit,
  onQuickPackSelect,
  onContactSelect,
  onAutoDetect,
}: RechargeFormProps) {
  const [connectionType, setConnectionType] =
    useState<(typeof connectionTypes)[number]>("Mobile Prepaid");
  const OperatorLogo =
    operator === "Reliance Jio"
      ? SiJio
      : operator === "Airtel"
        ? SiAirtel
        : null;

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 sm:flex">
        {tabs.map(([tab, label, Icon]) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            aria-pressed={activeTab === tab}
            className={`flex min-w-0 items-center gap-1 border-b-2 px-1.5 py-2 text-[8px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-1 sm:px-2 ${
              activeTab === tab
                ? "border-blue-900 bg-white text-blue-900"
                : "border-transparent text-slate-500"
            }`}
          >
            <Icon size={12} className="shrink-0" />
            <span className="leading-[10px]">{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="p-3 sm:p-4">
        {activeTab === "Mobile & DTH" ? (
          <>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {connectionTypes.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={connectionType === item}
                onClick={() => setConnectionType(item)}
                className={`rounded-md border px-2.5 py-1 text-[8px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  connectionType === item
                    ? "border-blue-200 bg-blue-50 text-blue-900"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                {item}
              </button>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-[1.05fr_1fr_1.2fr]">
              <label className="text-[8px] font-bold text-slate-600">
                {connectionType === "DTH Satellite"
                  ? "DTH Subscriber ID"
                  : connectionType === "Mobile Postpaid"
                    ? "Postpaid Mobile Number"
                    : "Mobile Number"}
                <span className="mt-1 flex h-8 items-center rounded-md border border-slate-200 px-2">
                  <span className="mr-2 border-r border-slate-200 pr-2 text-slate-500">
                    +91
                  </span>
                  <input
                    value={mobile}
                    onChange={(event) =>
                      onMobileChange(
                        event.target.value.replace(/[^\d ]/g, "").slice(0, 12),
                      )
                    }
                    placeholder="98765 43210"
                    inputMode="numeric"
                    className="w-full bg-transparent text-[9px] font-medium text-slate-800 outline-none"
                  />
                </span>
              </label>
              <label className="text-[8px] font-bold text-slate-600">
                Operator &amp; Telecom Circle
                <span className="mt-1 flex h-8 items-center rounded-md border border-slate-200 px-2">
                  <span
                    role="img"
                    aria-label={`${operator} logo`}
                    className={`mr-1 flex h-5 w-5 shrink-0 items-center justify-center ${
                      operator === "Airtel"
                        ? "text-red-600"
                        : "text-blue-900"
                    }`}
                  >
                    {OperatorLogo ? (
                      <OperatorLogo size={13} aria-hidden="true" />
                    ) : (
                      <span aria-hidden="true" className="text-[6px] font-extrabold">
                        {operator === "BSNL" ? "BSNL" : "Vi"}
                      </span>
                    )}
                  </span>
                  <select
                    value={operator}
                    onChange={(event) => onOperatorChange(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[9px] text-slate-700 outline-none"
                  >
                    <option>Reliance Jio</option>
                    <option>Airtel</option>
                    <option>Vi</option>
                    <option>BSNL</option>
                  </select>
                  <span className="mx-1 text-slate-300">·</span>
                  <select
                    value={circle}
                    onChange={(event) => onCircleChange(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[9px] text-slate-700 outline-none"
                  >
                    {circleOptions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </span>
              </label>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={onContactSelect}
                  className="h-8 flex-1 rounded-md border border-slate-200 px-2 text-[8px] font-semibold text-slate-600"
                >
                  Select from Contacts
                </button>
                <button
                  type="button"
                  onClick={onAutoDetect}
                  className="h-8 rounded-md border border-slate-200 px-2 text-[8px] font-semibold text-slate-600"
                >
                  Auto-Detect
                </button>
              </div>
            </div>

            <div className="mt-3">
              <p className="mb-1.5 text-[8px] font-bold text-slate-600">
                Browse Recommended Packs
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickPacks.map(({ name, amount: packAmount, description }) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={amount === String(packAmount)}
                    onClick={() =>
                      onQuickPackSelect(name, packAmount, description)
                    }
                    className={`rounded-full border px-2 py-1 text-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      amount === String(packAmount)
                        ? "border-blue-200 bg-blue-50 font-semibold text-blue-900"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
              <label className="text-[8px] font-bold text-slate-600">
                Recharge Amount
                <span className="mt-1 flex h-8 items-center rounded-md border border-slate-200 px-2 text-[12px] font-extrabold text-blue-900">
                  ₹
                  <input
                    value={amount}
                    onChange={(event) =>
                      onAmountChange(event.target.value.replace(/\D/g, ""))
                    }
                    inputMode="numeric"
                    className="ml-1 w-full bg-transparent text-[11px] font-bold outline-none"
                    aria-label="Recharge amount"
                  />
                </span>
              </label>
              <label className="text-[8px] font-bold text-slate-600">
                Apply Promo Code
                <span className="mt-1 flex h-8 items-center rounded-md border border-slate-200 px-2">
                  <BadgePercent size={12} className="mr-1 text-slate-400" />
                  <input
                    value={promo}
                    onChange={(event) => onPromoChange(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[9px] font-medium text-slate-700 outline-none"
                    aria-label="Promo code"
                  />
                  <button
                    type="button"
                    onClick={onApplyPromo}
                    className="rounded bg-amber-100 px-2 py-1 text-[8px] font-bold text-amber-900"
                  >
                    {promoApplied ? "Applied" : "Apply"}
                  </button>
                </span>
              </label>
              <button
                type="submit"
                className="mt-3 h-8 self-end rounded-md border border-slate-200 px-3 text-[8px] font-semibold text-slate-600 sm:mt-0"
              >
                Update Plan
              </button>
            </div>
          </>
        ) : activeTab === "Flights" ? (
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_0.7fr_auto]">
            <label className="text-[8px] font-bold text-slate-600">
              From
              <select
                defaultValue="DEL"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-700"
              >
                {airports.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[8px] font-bold text-slate-600">
              To
              <select
                defaultValue="BOM"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-700"
              >
                {airports.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[8px] font-bold text-slate-600">
              Travel Date
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                className="mt-1 h-8 w-full rounded-md border border-slate-200 px-2 text-[9px] text-slate-700"
              />
            </label>
            <label className="text-[8px] font-bold text-slate-600">
              Travellers
              <select
                defaultValue="1"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-700"
              >
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="mt-3 h-8 self-end rounded-md bg-blue-900 px-3 text-[8px] font-bold text-white hover:bg-blue-800 sm:mt-0"
            >
              Search Flights
            </button>
          </div>
        ) : activeTab === "OTT & Entertainment" ? (
          <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
            <label className="text-[8px] font-bold text-slate-600">
              Platform
              <select
                defaultValue="Netflix"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-700"
              >
                <option>Netflix</option>
                <option>Disney+ Hotstar</option>
                <option>SonyLIV</option>
                <option>Zee5</option>
              </select>
            </label>
            <label className="text-[8px] font-bold text-slate-600">
              Registered Email
              <input
                type="email"
                required
                placeholder="name@example.com"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 px-2 text-[9px] font-medium text-slate-700"
              />
            </label>
            <button
              type="submit"
              className="mt-3 h-8 self-end rounded-md bg-blue-900 px-3 text-[8px] font-bold text-white hover:bg-blue-800 sm:mt-0"
            >
              Browse OTT Plans
            </button>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
            <label className="text-[8px] font-bold text-slate-600">
              Service
              <select className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[9px] text-slate-700">
                <option>Business Email &amp; Cloud</option>
                <option>Virtual IVR &amp; Telephony</option>
                <option>GST Billing Services</option>
              </select>
            </label>
            <label className="text-[8px] font-bold text-slate-600">
              Business Email
              <input
                type="email"
                required
                placeholder="you@company.com"
                className="mt-1 h-8 w-full rounded-md border border-slate-200 px-2 text-[9px] font-medium text-slate-700"
              />
            </label>
            <button
              type="submit"
              className="mt-3 h-8 self-end rounded-md bg-blue-900 px-3 text-[8px] font-bold text-white hover:bg-blue-800 sm:mt-0"
            >
              Find Services
            </button>
          </div>
        )}
      </form>

      <button
        type="button"
        onClick={() => onTabChange("Flights")}
        className="flex w-full items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-left text-[8px] text-slate-600"
      >
        <Plane size={13} className="text-blue-800" />
        <span className="font-bold">Need Flight Booking?</span>
        <span>Switch to Instant Airways Portal</span>
        <span className="rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-900">
          Special Fare
        </span>
        <span className="ml-auto hidden items-center gap-1 sm:flex">
          Expand Airways Form <ChevronDown size={11} />
        </span>
      </button>
    </section>
  );
}
