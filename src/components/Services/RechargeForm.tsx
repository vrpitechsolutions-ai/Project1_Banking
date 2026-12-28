import { BadgeCheck } from "lucide-react";
import { useState } from "react";

export type ServiceCategory =
  | "Mobile & DTH Recharge"
  | "Domestic & International Airways"
  | "OTT & Entertainment"
  | "Enterprise Telephone & Email";

type RechargeFormProps = {
  activeService: ServiceCategory;
  onServiceChange: (service: ServiceCategory) => void;
  subscriber: string;
  onSubscriberChange: (subscriber: string) => void;
  promo: string;
  onPromoChange: (promo: string) => void;
};

const serviceTabs: ServiceCategory[] = [
  "Mobile & DTH Recharge",
  "Domestic & International Airways",
  "OTT & Entertainment",
  "Enterprise Telephone & Email",
];

const serviceDetails: Record<
  ServiceCategory,
  {
    subscriberLabel: string;
    subscriberPlaceholder: string;
    contactLabel: string;
    contacts: string[];
    providerLabel: string;
    providers: string[];
    packs: { name: string; amount: string }[];
  }
> = {
  "Mobile & DTH Recharge": {
    subscriberLabel: "Mobile Number / Subscriber ID",
    subscriberPlaceholder: "Enter mobile or subscriber ID",
    contactLabel: "Select from Contacts",
    contacts: ["Jio 5G - Delhi NCR", "Airtel - Delhi NCR", "Vi - Delhi NCR"],
    providerLabel: "Operator & Telecom Circle",
    providers: [
      "Reliance Jio - Delhi NCR",
      "Airtel - Delhi NCR",
      "Vodafone Idea - Delhi NCR",
    ],
    packs: [
      { name: "Hero 5G Unlimited", amount: "749" },
      { name: "True 1.5GB/day", amount: "299" },
      { name: "Annual Value Pack", amount: "2999" },
      { name: "Data Booster", amount: "99" },
      { name: "International Roaming", amount: "799" },
    ],
  },
  "Domestic & International Airways": {
    subscriberLabel: "Passenger Name / Mobile",
    subscriberPlaceholder: "Enter passenger or mobile details",
    contactLabel: "Departure City",
    contacts: ["Delhi (DEL)", "Mumbai (BOM)", "Bengaluru (BLR)"],
    providerLabel: "Arrival City / Airline",
    providers: ["Mumbai (BOM) - Air India", "Delhi (DEL) - IndiGo", "Bengaluru (BLR) - Air India"],
    packs: [
      { name: "Economy Saver", amount: "4190" },
      { name: "Flexi Economy", amount: "5490" },
      { name: "Business Class", amount: "12600" },
      { name: "Round Trip", amount: "7999" },
      { name: "Extra Baggage", amount: "1200" },
    ],
  },
  "OTT & Entertainment": {
    subscriberLabel: "Account Email / Phone",
    subscriberPlaceholder: "Enter account email or phone",
    contactLabel: "Choose Platform",
    contacts: ["Netflix", "JioCinema", "Disney+ Hotstar"],
    providerLabel: "Subscription Plan",
    providers: ["Monthly Plan", "Quarterly Plan", "Annual Plan"],
    packs: [
      { name: "Netflix Monthly", amount: "199" },
      { name: "JioCinema Premium", amount: "149" },
      { name: "Disney+ Hotstar", amount: "299" },
      { name: "SonyLIV Premium", amount: "299" },
      { name: "Annual Bundle", amount: "999" },
    ],
  },
  "Enterprise Telephone & Email": {
    subscriberLabel: "Business Email / Account ID",
    subscriberPlaceholder: "Enter business email or account ID",
    contactLabel: "Choose Service",
    contacts: ["Google Workspace", "Cloud Telephony", "Virtual Number"],
    providerLabel: "Service Region",
    providers: ["Delhi NCR", "Mumbai", "Pan India"],
    packs: [
      { name: "Google Workspace", amount: "299" },
      { name: "Cloud Telephony", amount: "499" },
      { name: "Virtual Number", amount: "299" },
      { name: "Business Email", amount: "199" },
      { name: "Annual Pro", amount: "2999" },
    ],
  },
};

type ServiceFormState = {
  contact: string;
  provider: string;
  selectedPack: string;
  amount: string;
};

const createServiceFormState = (service: ServiceCategory): ServiceFormState => ({
  contact: serviceDetails[service].contacts[0],
  provider: serviceDetails[service].providers[0],
  selectedPack: serviceDetails[service].packs[0].name,
  amount: serviceDetails[service].packs[0].amount,
});

const initialServiceFormState: Record<ServiceCategory, ServiceFormState> = {
  "Mobile & DTH Recharge": createServiceFormState("Mobile & DTH Recharge"),
  "Domestic & International Airways": createServiceFormState(
    "Domestic & International Airways"
  ),
  "OTT & Entertainment": createServiceFormState("OTT & Entertainment"),
  "Enterprise Telephone & Email": createServiceFormState(
    "Enterprise Telephone & Email"
  ),
};

export default function RechargeForm({
  activeService,
  onServiceChange,
  subscriber,
  onSubscriberChange,
  promo,
  onPromoChange,
}: RechargeFormProps) {
  const [tab, setTab] = useState("Mobile Prepaid");
  const [serviceForms, setServiceForms] = useState(initialServiceFormState);
  const [updateMessage, setUpdateMessage] = useState("");

  const currentService = serviceDetails[activeService];
  const currentForm = serviceForms[activeService];
  const isMobileRecharge = activeService === "Mobile & DTH Recharge";
  const isDth = isMobileRecharge && tab === "DTH Satellite";
  const subscriberDisplay =
    isMobileRecharge && !isDth
      ? subscriber.replace(/\D/g, "").replace(/^(\d{5})(\d+)/, "$1 $2")
      : subscriber;

  const updateCurrentForm = (changes: Partial<ServiceFormState>) => {
    setServiceForms((previous) => ({
      ...previous,
      [activeService]: { ...previous[activeService], ...changes },
    }));
  };

  const changeService = (service: ServiceCategory) => {
    onServiceChange(service);
    setUpdateMessage("");
  };

  const handleUpdatePlan = () => {
    const numericAmount = Number(currentForm.amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setUpdateMessage("Enter a valid amount greater than zero.");
      return;
    }

    const promoCode = promo.trim();
    const promoMessage = promoCode
      ? promoCode.toUpperCase() === "BHARAT100"
        ? ` Promo code ${promoCode} is applied in this demo.`
        : ` Promo code ${promoCode} is not recognized.`
      : "";
    setUpdateMessage(
      `${currentForm.selectedPack} updated to ₹${numericAmount}.${promoMessage}`
    );
  };

  return (
    <section className="recharge-panel" id="recharge">
      <div className="service-tabs">
        {serviceTabs.map((service) => (
          <button
            className={activeService === service ? "selected" : ""}
            type="button"
            key={service}
            aria-pressed={activeService === service}
            onClick={() => changeService(service)}
          >
            {service}
          </button>
        ))}
      </div>

      <div className="recharge-content">
        {activeService === "Mobile & DTH Recharge" && (
          <div className="sub-tabs">
            {["Mobile Prepaid", "Mobile Postpaid", "DTH Satellite"].map((item) => (
              <button
                type="button"
                key={item}
                className={tab === item ? "chosen" : ""}
                aria-pressed={tab === item}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
            <span className="recharge-assurance">
              <BadgeCheck size={14} />
              BBPS Guaranteed 30-sec Auto-Sync
            </span>
          </div>
        )}

        <div className="form-grid">
          <label>
            <span className="form-field-title">
              {isDth ? "DTH Subscriber ID" : currentService.subscriberLabel}
              {isMobileRecharge && !isDth && <small>Select from Contacts</small>}
            </span>
            {isMobileRecharge && !isDth ? (
              <span className="mobile-subscriber-input">
                <span>+91</span>
                <input
                  inputMode="numeric"
                  value={subscriberDisplay}
                  onChange={(event) =>
                    onSubscriberChange(
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                  placeholder="98765 43210"
                  maxLength={11}
                />
              </span>
            ) : (
              <input
                value={subscriber}
                onChange={(event) => onSubscriberChange(event.target.value)}
                placeholder={currentService.subscriberPlaceholder}
                maxLength={80}
              />
            )}
          </label>

          <label>
            {currentService.contactLabel}
            <select
              value={currentForm.contact}
              onChange={(event) => updateCurrentForm({ contact: event.target.value })}
            >
              {currentService.contacts.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="form-field-title">
              {isDth ? "DTH Operator" : currentService.providerLabel}
              {isMobileRecharge && <small>Auto-Detected</small>}
            </span>
            <select
              value={currentForm.provider}
              onChange={(event) => updateCurrentForm({ provider: event.target.value })}
            >
              {currentService.providers.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="recommended">
          <b>Browse Recommended {activeService === "Mobile & DTH Recharge" ? "Packs" : "Options"}</b>

          <div className="pack-list">
            {currentService.packs.map((pack) => (
              <button
                type="button"
                key={pack.name}
                className={currentForm.selectedPack === pack.name ? "pill chosen" : "pill"}
                aria-pressed={currentForm.selectedPack === pack.name}
                onClick={() => {
                  updateCurrentForm({ selectedPack: pack.name, amount: pack.amount });
                  setUpdateMessage("");
                }}
              >
                {pack.name}
              </button>
            ))}
          </div>
        </div>

        <div className="payment-fields">
          <label>
            {activeService === "Mobile & DTH Recharge" ? "Recharge Amount" : "Service Amount"}
            <span className="currency-input">
              <span>₹</span>
              <input
                inputMode="decimal"
                value={currentForm.amount}
                onChange={(event) =>
                  updateCurrentForm({
                    amount: event.target.value.replace(/[^\d.]/g, ""),
                  })
                }
              />
            </span>
          </label>

          <label>
            Apply Promo Code
            <input
              value={promo}
              onChange={(event) => onPromoChange(event.target.value)}
            />
            {promo.trim().toUpperCase() === "BHARAT100" && (
              <small className="promo-applied" role="status">
                BHARAT100 Applied
              </small>
            )}
            {promo.trim() && promo.trim().toUpperCase() !== "BHARAT100" && (
              <small className="promo-invalid" role="status">
                Promo code not recognized
              </small>
            )}
          </label>

          <button className="outline-btn" type="button" onClick={handleUpdatePlan}>
            ↻ Update Plan
          </button>
        </div>
        {updateMessage && <p className="plan-update-message" role="status">{updateMessage}</p>}
      </div>

      <div className="flight-strip">
        <b>✈ Need Flight Booking? Switch to Instant Airways Portal</b>
        <div>
          <span>Special Fares</span>
          <button
            className="expand-flight"
            type="button"
            onClick={() => changeService("Domestic & International Airways")}
          >
            Expand Airways Form⌄
          </button>
        </div>
      </div>
    </section>
  );
}
