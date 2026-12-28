import { useState } from "react";
import {
  Star,
  Truck,
  ShieldCheck,
  CreditCard,
  ImageOff,
} from "lucide-react";

export interface ProductItem {
  id: string;
  title: string;
  category: string;
  subtitle: string;
  image: string;
  badgeText: string;
  badgeVariant: "red" | "amber";
  rating: string;
  reviews: string;
  price: string;
  originalPrice: string;
  savingsText: string;
  metaText: string;
  metaIcon: "truck" | "emi" | "shield";
  secondaryBtnText: string;
  secondaryBtnVariant: "outline" | "amber";
}

interface ProductcardProps {
  product: ProductItem;
  onAddToCart?: (title: string) => void;
  onSecondaryAction?: (title: string, action: string) => void;
}

export default function Productcard({
  product,
  onAddToCart,
  onSecondaryAction,
}: ProductcardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const badgeClasses =
    product.badgeVariant === "amber"
      ? "bg-[#F59E0B] text-[#0B2562]"
      : "bg-[#DC2626] text-white";

  const secondaryBtnClasses =
    product.secondaryBtnVariant === "amber"
      ? "bg-[#F59E0B] text-[#0B2562] border border-[#F59E0B] hover:bg-[#FBBF24]"
      : "bg-[#F8FAFC] text-[#0B2562] border border-[#CBD5E1] hover:bg-[#EFF6FF]";

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-xs transition-shadow hover:shadow-md">
      {/* Product Image Frame with clean fallback */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#EEF2F6]">
        <span
          className={`absolute left-2.5 top-2.5 z-10 rounded px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shadow-xs ${badgeClasses}`}
        >
          {product.badgeText}
        </span>

        <span className="absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#0F172A] shadow-xs">
          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
          {product.rating}{" "}
          <span className="font-normal text-[#64748B]">
            ({product.reviews})
          </span>
        </span>

        {!imgFailed ? (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 pt-6 text-center text-[#64748B]">
            <ImageOff className="h-6 w-6 text-[#94A3B8]" />
            <span className="text-[11px] font-medium">
              Add {product.image} in public/
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[10px] font-semibold tracking-wide text-[#64748B] uppercase">
          {product.category}
        </p>

        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-[#0F172A]">
          {product.title}
        </h3>

        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#64748B]">
          {product.subtitle}
        </p>

        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-base font-extrabold text-[#0B2562]">
            {product.price}
          </span>
          <span className="text-[11px] text-[#94A3B8] line-through">
            {product.originalPrice}
          </span>
          <span className="text-[11px] font-semibold text-[#15803D]">
            {product.savingsText}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[11px]">
          {product.metaIcon === "truck" && (
            <Truck className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
          )}
          {product.metaIcon === "emi" && (
            <CreditCard className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
          )}
          {product.metaIcon === "shield" && (
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B2562]" />
          )}
          <span
            className={`truncate font-medium ${
              product.metaIcon === "truck"
                ? "text-[#15803D]"
                : product.metaIcon === "emi"
                  ? "text-[#1D4ED8]"
                  : "text-[#334155]"
            }`}
          >
            {product.metaText}
          </span>
        </div>

        {/* Actions pinned to bottom so cards align evenly */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <button
            type="button"
            onClick={() => onAddToCart?.(product.title)}
            className="w-full rounded-lg bg-[#0B2562] px-2.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#13327D] sm:text-xs"
          >
            Add to Cart
          </button>

          <button
            type="button"
            onClick={() =>
              onSecondaryAction?.(product.title, product.secondaryBtnText)
            }
            className={`w-full rounded-lg px-2.5 py-2 text-[11px] font-semibold whitespace-nowrap transition-colors sm:text-xs ${secondaryBtnClasses}`}
          >
            {product.secondaryBtnText}
          </button>
        </div>
      </div>
    </article>
  );
}
