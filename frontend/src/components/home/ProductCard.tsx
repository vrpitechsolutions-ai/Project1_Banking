import { ArrowUpRight, Star } from "lucide-react";
import type { HomeProduct } from "../../data/homeProducts";
import { formatRupees } from "../../data/homeProducts";

type ProductCardProps = {
  product: HomeProduct;
  onOpen: (product: HomeProduct) => void;
  onAddToCart: (product: HomeProduct) => void;
  onBuyNow: (product: HomeProduct) => void;
};

function ProductCard({
  product,
  onOpen,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-slate-50 p-3 sm:h-40">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-900">
          {product.badge}
        </span>
        <button
          type="button"
          onClick={() => onOpen(product)}
          aria-label={`View ${product.name}`}
          className="h-full w-full cursor-zoom-in"
        >
          <img
            src={product.image}
            alt={product.imageAlt}
            loading="lazy"
            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
          />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[9px] font-semibold uppercase tracking-wide text-blue-700">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-700">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating}
            <span className="font-normal text-slate-400">
              ({product.reviews.toLocaleString("en-IN")})
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="mb-1 text-left text-xs font-bold leading-snug text-slate-900 hover:text-blue-800 sm:text-sm"
        >
          {product.purchaseLabel}
        </button>
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {product.description}
        </p>
        <p className="text-[9px] leading-relaxed text-emerald-700">
          {product.delivery}
        </p>
        <p className="mb-2 text-[9px] leading-relaxed text-slate-500">
          {product.extraInfo}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-extrabold text-slate-900">
              {formatRupees(product.price)}
            </p>
            <p className="text-[10px] text-slate-400 line-through">
              {formatRupees(product.originalPrice)}
            </p>
            <p className="text-[9px] font-semibold text-emerald-700">
              Save {formatRupees(product.originalPrice - product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="rounded-lg bg-[#0b2f78] px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800"
          >
            Add to Cart
          </button>
        </div>
        <button
          type="button"
          onClick={() => onBuyNow(product)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-blue-100 py-2 text-xs font-semibold text-blue-800 transition hover:bg-blue-50"
        >
          Buy with 1-Click <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
