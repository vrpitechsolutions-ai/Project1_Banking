
import type { ComponentType } from "react";
import {
  Gift,
  Home,
  UsersRound,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

export type NavTabId =
  | "home"
  | "ecommerce"
  | "buy-products"
  | "financial-services"
  | "referral"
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
    breadcrumb: "E-Commerce & Referral Program",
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
    id: "referral",
    label: "Referral",
    icon: UsersRound,
    breadcrumb: "Referral Program",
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
