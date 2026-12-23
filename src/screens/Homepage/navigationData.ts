import type { ComponentType } from "react";
import {
  Gift,
  Home,
  Landmark,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

export type NavTabId =
  | "home"
  | "ecommerce"
  | "buy-products"
  | "financial-services"
  | "gift-cards"
  | "ekart";

export interface NavItem {
  id: NavTabId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string;
  breadcrumb: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    icon: Home,
    breadcrumb: "E-Commerce & Financial Services",
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    icon: Store,
    breadcrumb: "E-Commerce Marketplace",
  },
  {
    id: "buy-products",
    label: "Buy Products",
    icon: ShoppingBag,
    breadcrumb: "Buy Products",
  },
  {
    id: "financial-services",
    label: "Financial Services",
    icon: Landmark,
    badge: "FINTECH",
    breadcrumb: "Financial Services",
  },
  {
    id: "gift-cards",
    label: "Gift Cards",
    icon: Gift,
    breadcrumb: "Gift Cards & Vouchers",
  },
  {
    id: "ekart",
    label: "E-Kart",
    icon: Truck,
    breadcrumb: "E-Kart Delivery Hub",
  },
];
