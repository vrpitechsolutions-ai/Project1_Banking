
import { useState } from "react";
import { recommendedPlans, type RecommendedPlan } from "./planData";

type PlanFilter = "All Offers" | "84/90 Days" | "2GB/Day + 5G" | "OTT Included";

export type { RecommendedPlan } from "./planData";

const filters: PlanFilter[] = [
  "All Offers",
  "84/90 Days",
  "2GB/Day + 5G",
  "OTT Included",
];

type RecommendedPlansProps = {
  selectedPlan: RecommendedPlan;
  onSelectPlan: (plan: RecommendedPlan) => void;
};

export default function RecommendedPlans({
  selectedPlan,
  onSelectPlan,
}: RecommendedPlansProps) {
  const [activeFilter, setActiveFilter] = useState<PlanFilter>("All Offers");
  const visiblePlans = recommendedPlans.filter((plan) => {
    if (activeFilter === "All Offers") return true;
    if (activeFilter === "84/90 Days") {
      return plan.validity === "84 Days" || plan.validity === "90 Days";
    }
    if (activeFilter === "2GB/Day + 5G") {
      return /\d(?:\.\d+)?GB\/Day|5G/.test(plan.data);
    }
    return ["JioCinema + Music", "Disney+ Hotstar 3M", "Binge Mobile Pass"].includes(
      plan.ott
    );
  });

  return (
    <section className="plans-section" id="plans">

      <div className="plans-title">
        <div>
          <h3>Curated Digital Bundles & Recommended Plans</h3>
          <p>
            Selected specifically for Delhi NCR Circle • Instant Activation
          </p>
        </div>
        <div className="plan-filters" aria-label="Filter plans">
          <span>Filter by:</span>
          {filters.map((filter) => (
            <button
              type="button"
              className={activeFilter === filter ? "active" : ""}
              key={filter}
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="plans-list">
        {visiblePlans.map((plan) => {
          const BrandIcon = plan.brandIcon;

          return (
            <article
              className={`plan-card ${plan.brand === selectedPlan.brand ? "plan-selected" : ""}`}
              key={plan.title}
            >
              <div className="plan-heading">
                <span
                  className={`brand-square brand-${plan.brand}`}
                  role="img"
                  aria-label={`${plan.logo} logo`}
                >
                  <BrandIcon size={14} aria-hidden="true" />
                </span>

                <div className="plan-name">
                  <h3>{plan.title}</h3>
                  <p>{plan.description}</p>
                </div>

                <span className="plan-tag">{plan.tag}</span>
              </div>

              <div className="plan-bottom">
                <div className="plan-features">
                  {plan.features.map((feature) => (
                    <div key={feature.label}>
                      <small>{feature.label}</small>
                      <b>{feature.value}</b>
                    </div>
                  ))}
                </div>

                <div className="plan-price">
                  <del>{plan.originalPrice}</del>
                  <strong>
                    {plan.price}
                    {plan.priceSuffix && <small>{plan.priceSuffix}</small>}
                  </strong>
                  <span className="plan-price-note">{plan.priceNote}</span>

                  <button
                    className={plan.brand === selectedPlan.brand ? "selected-plan-btn" : "outline-btn"}
                    type="button"
                    onClick={() => {
                      onSelectPlan(plan);
                      document.getElementById("checkout")?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                  >
                    {plan.brand === selectedPlan.brand ? "✓ Selected" : plan.ctaLabel}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

    </section>
  );
}
