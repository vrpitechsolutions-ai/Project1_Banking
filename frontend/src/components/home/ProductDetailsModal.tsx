import { useState } from "react";
import { Minus, Plus, ShieldCheck, Star, Truck } from "lucide-react";
import type { HomeProduct } from "../../data/homeProducts";
import { formatRupees } from "../../data/homeProducts";
import HomeModal from "./HomeModal";

type ProductDetailsModalProps = {
  product: HomeProduct;
  onClose: () => void;
  onAddToCart: (product: HomeProduct, quantity: number) => void;
};

function ProductDetailsModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);

  return (
    <HomeModal title="Product details" onClose={onClose} size="wide">
      <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
        <div className="flex min-h-64 items-center justify-center rounded-xl bg-slate-50 p-5">
          <img
            src={product.image}
            alt={product.imageAlt}
            className="max-h-72 w-full object-contain"
          />
        </div>
        <div className="flex flex-col">
          <span className="mb-2 w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {product.badge}
          </span>
          <h3 className="text-xl font-extrabold leading-snug text-slate-900">
            {product.name}
          </h3>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <strong>{product.rating}</strong>
            <span>({product.reviews.toLocaleString("en-IN")} reviews)</span>
          </p>
          <p className="mt-4 text-2xl font-extrabold text-slate-900">
            {formatRupees(product.price)}
            <span className="ml-2 text-sm font-medium text-slate-400 line-through">
              {formatRupees(product.originalPrice)}
            </span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>
          <p className="mt-2 text-xs font-semibold text-emerald-700">
            Save {formatRupees(product.originalPrice - product.price)} ·{" "}
            {product.category}
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
            <Truck className="h-4 w-4" />
            {product.delivery}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {product.extraInfo}
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-blue-700" />
            Demo listing. Availability and warranty are subject to seller terms.
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <div className="inline-flex items-center rounded-lg border border-slate-200">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="p-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-9 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((current) => current + 1)}
                className="p-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, quantity);
                onClose();
              }}
              className="min-w-40 flex-1 rounded-lg bg-[#0b2f78] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </HomeModal>
  );
}

export default ProductDetailsModal;
