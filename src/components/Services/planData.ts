import type { IconType } from "react-icons";
import {
  SiAirindia,
  SiAirtel,
  SiGoogle,
  SiJio,
  SiTata,
} from "react-icons/si";

export type RecommendedPlan = {
  logo: string;
  brand: string;
  brandIcon: IconType;
  title: string;
  summaryTitle: string;
  description: string;
  summaryDetails: string;
  orderType: string;
  validity: string;
  data: string;
  ott: string;
  price: string;
  originalPrice: string;
  priceSuffix?: string;
  priceNote: string;
  features: { label: string; value: string }[];
  ctaLabel: string;
  tag: string;
};

export const recommendedPlans: RecommendedPlan[] = [
  {
    logo: "Jio",
    brand: "jio",
    brandIcon: SiJio,
    title: "Jio True 5G ₹749 Pack",
    summaryTitle: "Jio Prepaid 5G Unlimited Recharge",
    description: "Unlimited Calls • 100 SMS/Day • Pan-India National Roaming",
    summaryDetails: "90 Days • 2GB/Day + Free OTT App Access",
    orderType: "Mobile recharge",
    validity: "90 Days",
    data: "2GB/Day + 5G",
    ott: "JioCinema + Music",
    price: "₹749",
    originalPrice: "₹799",
    priceNote: "₹8.32/day effective",
    features: [
      { label: "Validity", value: "90 Days" },
      { label: "Data Benefit", value: "2GB/Day + 5G" },
      { label: "OTT Included", value: "JioCinema + Music" },
    ],
    ctaLabel: "Selected",
    tag: "Most Popular • 5% Bharat Pay Cashback",
  },
  {
    logo: "airtel",
    brand: "airtel",
    brandIcon: SiAirtel,
    title: "Airtel Mega OTT Combo ₹999",
    summaryTitle: "Airtel Mega OTT Combo",
    description: "Unlimited 5G Data • True Unlimited Voice • Free Wynk Music",
    summaryDetails: "84 Days • 2.5GB/Day • Disney+ Hotstar 3M",
    orderType: "Mobile recharge",
    validity: "84 Days",
    data: "2.5GB/Day",
    ott: "Disney+ Hotstar 3M",
    price: "₹999",
    originalPrice: "₹1,199",
    priceNote: "Includes Apollo 24|7",
    features: [
      { label: "Validity", value: "84 Days" },
      { label: "Data Benefit", value: "2.5GB/Day" },
      { label: "OTT Included", value: "Disney+ Hotstar 3M" },
    ],
    ctaLabel: "Select & Buy Now",
    tag: "Most Popular • 5% Bharat Pay Cashback",
  },
  {
    logo: "TATA",
    brand: "tata",
    brandIcon: SiTata,
    title: "Tata Play Mega Sports HD Pack ₹450/mo",
    summaryTitle: "Tata Play Mega Sports HD Pack",
    description: "120+ Channels • 40+ HD Sports • Star & Sony Networks included",
    summaryDetails: "30 Days • 1080i Dolby • Binge Mobile Pass",
    orderType: "DTH subscription",
    validity: "30 Days",
    data: "1080i Dolby",
    ott: "Binge Mobile Pass",
    price: "₹450",
    originalPrice: "₹525",
    priceSuffix: "/mo",
    priceNote: "Billed monthly",
    features: [
      { label: "Billing", value: "30 Days" },
      { label: "HD Quality", value: "1080i Dolby" },
      { label: "Free Addon", value: "Binge Mobile Pass" },
    ],
    ctaLabel: "Select & Buy Now",
    tag: "Instant ₹75 UPI Cashback",
  },
  {
    logo: "AI",
    brand: "air-india",
    brandIcon: SiAirindia,
    title: "Air India AI-805 Flight Ticket (DEL → BOM)",
    summaryTitle: "Air India AI-805 Flight Ticket (DEL → BOM)",
    description: "Non-stop 2h 10m • Free 15kg Check-in • Complimentary Hot Meal",
    summaryDetails: "06:00 DEL (T3) • 2h 10m Non-stop • 08:10 BOM (T2)",
    orderType: "Flight booking",
    validity: "06:00",
    data: "On-time 94%",
    ott: "08:10 Arrival",
    price: "₹4,190",
    originalPrice: "₹4,890",
    priceNote: "Instant Web Check-in",
    features: [
      { label: "Departure", value: "06:00 · DEL (T3)" },
      { label: "Flight", value: "2h 10m · On-time 94%" },
      { label: "Arrival", value: "08:10 · BOM (T2)" },
    ],
    ctaLabel: "Book Flight",
    tag: "Zero Convenience Fee via UPI",
  },
  {
    logo: "G",
    brand: "google",
    brandIcon: SiGoogle,
    title: "Google Workspace + Indian Virtual IVR",
    summaryTitle: "Google Workspace + Indian Virtual IVR",
    description: "Professional custom domain email • Delhi/Mumbai Virtual IVR hotline",
    summaryDetails: "30GB Pooled • Unlimited IVR • 18% ITC Claim",
    orderType: "Business subscription",
    validity: "30GB Pooled",
    data: "Unlimited IVR",
    ott: "18% ITC Claim",
    price: "₹299",
    originalPrice: "₹450",
    priceSuffix: "/mo",
    priceNote: "Zero Setup Fee",
    features: [
      { label: "Cloud Storage", value: "30GB Pooled" },
      { label: "IVR Calls", value: "Unlimited In" },
      { label: "Compliance", value: "18% ITC Claim" },
    ],
    ctaLabel: "Subscribe Now",
    tag: "GST Invoice Ready",
  },
];
