import { useState, type FormEvent } from "react";
import CheckoutSidebar, {
  type PaymentMethod,
} from "../components/Services/CheckoutSidebar";
import RechargeForm, {
  type RechargeTab,
} from "../components/Services/RechargeForm";
import RecommendedBundles from "../components/Services/RecommendedBundles";
import ServiceCategoryGrid, {
  type ServiceCategory,
} from "../components/Services/ServiceCategoryGrid";
import ServicesFooter from "../components/Services/ServicesFooter";
import ServicesHeader from "../components/Services/ServicesHeader";
import ServicesIntro from "../components/Services/ServicesIntro";
import TrustStrip from "../components/Services/TrustStrip";

type ServiceScreenProps = {
  onBack: () => void;
  onNavigationSelect: (item: string) => void;
};

export default function ServicesScreen({
  onBack,
  onNavigationSelect,
}: ServiceScreenProps) {
  const [activeTab, setActiveTab] = useState<RechargeTab>("Mobile & DTH");
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>("Recharges & Bill Pay");
  const [mobile, setMobile] = useState("98765 43210");
  const [operator, setOperator] = useState("Reliance Jio");
  const [circle, setCircle] = useState("Delhi NCR");
  const [amount, setAmount] = useState("749");
  const [promo, setPromo] = useState("BHARAT100");
  const [promoApplied, setPromoApplied] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [selectedPack, setSelectedPack] = useState("Jio True 5G ₹749 Pack");
  const [packDescription, setPackDescription] = useState(
    "90 Days · 2GB/Day + 5G · Free OTT App Access",
  );
  const [notice, setNotice] = useState("");

  const baseAmount = Number(amount) || 0;
  const discount = promoApplied ? 50 : 0;
  const total = Math.max(0, baseAmount - discount);

  function handleCategorySelect(category: ServiceCategory) {
    setSelectedCategory(category);
    if (category === "Buy Tickets (Airways)") setActiveTab("Flights");
    else if (category === "OTT Platforms") setActiveTab("OTT & Entertainment");
    else if (category === "Professional Services") setActiveTab("Enterprise");
    else if (category === "Recharges & Bill Pay") setActiveTab("Mobile & DTH");
  }

  function handleTabChange(tab: RechargeTab) {
    setActiveTab(tab);
    if (tab === "Mobile & DTH") setSelectedCategory("Recharges & Bill Pay");
    else if (tab === "Flights") setSelectedCategory("Buy Tickets (Airways)");
    else if (tab === "OTT & Entertainment") setSelectedCategory("OTT Platforms");
    else setSelectedCategory("Professional Services");
  }

  function handleFindPlans(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeTab === "Flights") {
      setNotice("Flight search is ready. Select a flight from the offers below.");
      return;
    }
    if (activeTab === "OTT & Entertainment") {
      setNotice("OTT plans are ready. Select an offer from the bundles below.");
      return;
    }
    if (activeTab === "Enterprise") {
      setNotice("Professional services are ready. Select an offer from below.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.replace(/\s/g, ""))) {
      setNotice("Enter a valid 10-digit mobile number.");
      return;
    }
    setNotice("Recommended packs are shown below for your selected circle.");
  }

  function handleApplyPromo() {
    const isValid = promo.trim().toUpperCase() === "BHARAT100";
    setPromoApplied(isValid);
    setNotice(
      isValid
        ? "BHARAT100 applied. You save ₹50."
        : "That promo code is not valid.",
    );
  }

  function handleProceed() {
    if (baseAmount <= 0) {
      setNotice("Enter a valid recharge amount first.");
      return;
    }
    setNotice(
      `Demo checkout ready: ₹${total.toFixed(2)} using ${
        paymentMethod === "wallet" ? "Bharat Commerce Wallet" : "UPI / RuPay"
      }. Payment gateway is not connected.`,
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-[#20283a]">
      <ServicesHeader
        onBack={onBack}
        onNavigationSelect={onNavigationSelect}
        onUtilityAction={(action) => {
          setNotice(
            action === "Refresh services"
              ? "Services refreshed."
              : action === "Shopping cart"
                ? "Your cart is empty."
                : "Notifications are not connected in this demo.",
          );
        }}
      />

      <main
        className="mx-auto w-full max-w-[1320px] px-4 pb-8 pt-4 sm:w-[92%] sm:px-4 lg:px-8"
        style={{ overflowAnchor: "none" }}
      >
        <ServicesIntro />
        <ServiceCategoryGrid
          selectedCategory={selectedCategory}
          onSelect={handleCategorySelect}
        />

        <div className="grid items-start gap-x-3 gap-y-4 md:grid-cols-[minmax(0,1.85fr)_minmax(250px,0.8fr)]">
          <div className="min-w-0">
            <RechargeForm
              activeTab={activeTab}
              mobile={mobile}
              operator={operator}
              circle={circle}
              amount={amount}
              promo={promo}
              promoApplied={promoApplied}
              onTabChange={handleTabChange}
              onMobileChange={setMobile}
              onOperatorChange={setOperator}
              onCircleChange={setCircle}
              onAmountChange={setAmount}
              onPromoChange={(value) => {
                setPromo(value);
                setPromoApplied(false);
              }}
              onApplyPromo={handleApplyPromo}
              onSubmit={handleFindPlans}
              onQuickPackSelect={(name, price, description) => {
                setSelectedPack(name);
                setPackDescription(description);
                setAmount(String(price));
                setNotice(`${name} selected.`);
              }}
              onContactSelect={() =>
                setNotice(
                  "Contact picker is unavailable in this demo. Enter the mobile number manually.",
                )
              }
              onAutoDetect={() => {
                if (!/^[6-9]\d{9}$/.test(mobile.replace(/\s/g, ""))) {
                  setNotice("Enter a valid mobile number before auto-detection.");
                  return;
                }
                setOperator("Reliance Jio");
                setCircle("Delhi NCR");
                setNotice("Demo auto-detection: Reliance Jio · Delhi NCR.");
              }}
            />

            <RecommendedBundles
              selectedPack={selectedPack}
              onSelectPack={(name, price, description) => {
                setSelectedPack(name);
                setPackDescription(description);
                setAmount(String(price));
                setNotice("");
              }}
              onServiceAction={(name, price, description) => {
                setSelectedPack(name);
                setPackDescription(description);
                setAmount(String(price));
                setNotice(`${name} selected. Provider integration is pending.`);
              }}
            />
          </div>

          <CheckoutSidebar
            mobile={mobile}
            selectedProduct={selectedPack}
            productDescription={packDescription}
            baseAmount={baseAmount}
            discount={discount}
            total={total}
            promoApplied={promoApplied}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            onProceed={handleProceed}
            onSupport={() => setNotice("Bharat Mitra support is available 24x7.")}
          />
        </div>

        {notice && (
          <p
            role="status"
            className="mt-3 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-blue-900"
          >
            {notice}
          </p>
        )}

        <TrustStrip />
      </main>

      <ServicesFooter />
    </div>
  );
}
