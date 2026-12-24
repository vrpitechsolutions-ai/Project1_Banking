import { ShoppingBag, ChevronRight, Wrench } from "lucide-react";
import Productcard from "./Productcard";
import type { ProductItem } from "./Productcard";

interface ProductsectionProps {
  onNotify?: (message: string) => void;
}

const TOP_DEALS: ProductItem[] = [
  {
    id: "boat-airdopes",
    title: "boAt Airdopes Pro Max Wireless",
    category: "AUDIO & ELECTRONICS",
    subtitle: "50H Playtime, Quad Mics with ENx Tech",
    image: "/images/boat-airdopes.jpg",
    badgeText: "60% OFF",
    badgeVariant: "red",
    rating: "4.5",
    reviews: "18.2k",
    price: "₹1,299",
    originalPrice: "₹3,499",
    savingsText: "Save ₹2,200",
    metaText: "Free Express Delivery by Tomorrow, 5 PM",
    metaIcon: "truck",
    secondaryBtnText: "Buy with 1-Click",
    secondaryBtnVariant: "outline",
  },
  {
    id: "samsung-galaxy",
    title: "Samsung Galaxy 5G (8GB/128GB)",
    category: "MOBILES & TABLETS",
    subtitle: "50MP OIS Camera, Super AMOLED Display",
    image: "/images/samsung-galaxy.jpg",
    badgeText: "FESTIVE DEAL",
    badgeVariant: "amber",
    rating: "4.7",
    reviews: "42.5k",
    price: "₹16,499",
    originalPrice: "₹23,000",
    savingsText: "28% Off",
    metaText: "No Cost EMI from ₹1,375/mo with Bharat Pay",
    metaIcon: "emi",
    secondaryBtnText: "Buy with EMI",
    secondaryBtnVariant: "amber",
  },
  {
    id: "havells-kettle",
    title: "Havells 1.8L Stainless Steel Kettle",
    category: "HOME & KITCHEN",
    subtitle: "Auto Shut-off, 1500W Fast Boil Technology",
    image: "/images/havells-kettle.jpg",
    badgeText: "52% OFF",
    badgeVariant: "red",
    rating: "4.3",
    reviews: "21.1k",
    price: "₹899",
    originalPrice: "₹1,895",
    savingsText: "Save ₹996",
    metaText: "1 Year National On-Site Warranty",
    metaIcon: "shield",
    secondaryBtnText: "1-Click Buy",
    secondaryBtnVariant: "outline",
  },
  {
    id: "prestige-cookware",
    title: "Prestige Omega Deluxe Induction 3-Pc...",
    category: "KITCHEN & DINING",
    subtitle: "Durable Granite Finish, Gas & Induction Friendly",
    image: "/images/prestige-cookware.jpg",
    badgeText: "48% OFF",
    badgeVariant: "red",
    rating: "4.6",
    reviews: "14.8k",
    price: "₹2,199",
    originalPrice: "₹3,850",
    savingsText: "Save ₹1,651",
    metaText: "Free 2-Day Delivery across India",
    metaIcon: "truck",
    secondaryBtnText: "1-Click Buy",
    secondaryBtnVariant: "outline",
  },
];

export default function Productsection({ onNotify }: ProductsectionProps) {
  return (
    <section
      id="ekart-deals"
      className="flex h-full min-w-0 flex-col gap-3.5"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ShoppingBag className="h-4 w-4 shrink-0 text-[#0B2562]" />
          <h2 className="truncate text-sm font-bold text-[#0F172A] sm:text-base">
            E-Kart &amp; Top Product Deals
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onNotify?.("Opening full E-Kart catalog")}
          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          View All Catalog
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 2x2 Product grid */}
      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
        {TOP_DEALS.map((item) => (
          <Productcard
            key={item.id}
            product={item}
            onAddToCart={(title) => onNotify?.(`Added "${title}" to cart`)}
            onSecondaryAction={(title, action) =>
              onNotify?.(`${action}: ${title}`)
            }
          />
        ))}
      </div>

      {/* Doorstep Appliances Repair & Service strip */}
      <div className="mt-1 flex flex-col items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#EEF2FA]/60 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B2562] text-white">
            <Wrench className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-[#0F172A] sm:text-sm">
              Doorstep Appliances Repair &amp; Service
            </h3>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Verified technicians at your home within 2 hours. 30-day service
              guarantee.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNotify?.("Opening Doorstep Repair booking")}
          className="w-full shrink-0 rounded-lg bg-[#0B2562] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13327D] sm:w-auto"
        >
          Book Service Now
        </button>
      </div>
    </section>
  );
}
