import { useState } from "react";
import Header from "../components/Services/Header";
import Navigation from "../components/Services/Navigation";
import PageHeading from "../components/Services/PageHeading";
import ServiceCards from "../components/Services/ServiceCards";
import RechargeForm, {
  type ServiceCategory,
} from "../components/Services/RechargeForm";
import RecommendedPlans from "../components/Services/RecommendedPlans";
import {
  recommendedPlans,
  type RecommendedPlan,
} from "../components/Services/planData";
import OrderSummary from "../components/Services/OrderSummary";
import TrustSection from "../components/Services/TrustBar";
import Footerpage from "../components/Services/Footer";

export default function ServicesScreen() {
  const [activeService, setActiveService] = useState<ServiceCategory>(
    "Mobile & DTH Recharge"
  );
  const [subscriber, setSubscriber] = useState("9876543210");
  const [promo, setPromo] = useState("BHARAT100");
  const [selectedPlan, setSelectedPlan] = useState<RecommendedPlan>(
    recommendedPlans[0]
  );

  return (
    <div className="services-page">
      <Header />
      <Navigation />

      <div className="main-container">
        <PageHeading />

        <ServiceCards
          onServiceSelect={(category) => {
            if (category) setActiveService(category);
            document
              .getElementById(category ? "recharge" : "checkout")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />

        <div className="content-layout">
          <div className="left-section">
            <RechargeForm
              activeService={activeService}
              onServiceChange={setActiveService}
              subscriber={subscriber}
              onSubscriberChange={setSubscriber}
              promo={promo}
              onPromoChange={setPromo}
            />
            <RecommendedPlans
              selectedPlan={selectedPlan}
              onSelectPlan={setSelectedPlan}
            />
          </div>

          <div className="right-section">
            <OrderSummary
              selectedPlan={selectedPlan}
              subscriber={subscriber}
              promo={promo}
            />

            <div className="invoice-note">
              <span aria-hidden="true">▣</span>
              <div>
                <b>Automated GST Invoices</b>
                <small>
                  Tax invoices are sent directly to your registered business
                  email instantly.
                </small>
              </div>
            </div>
          </div>
        </div>

        <TrustSection />
      </div>

      <Footerpage />
    </div>
  );
}
