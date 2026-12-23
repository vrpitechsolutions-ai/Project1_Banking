import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { HomeProduct } from "../../data/homeProducts";
import { formatRupees } from "../../data/homeProducts";

export type CartEntry = {
  product: HomeProduct;
  quantity: number;
};

type CartDrawerProps = {
  entries: CartEntry[];
  onClose: () => void;
  onChangeQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onContinueShopping: () => void;
};

function CartDrawer({
  entries,
  onClose,
  onChangeQuantity,
  onRemove,
  onContinueShopping,
}: CartDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const subtotal = entries.reduce(
    (total, entry) => total + entry.product.price * entry.quantity,
    0,
  );

  return (
    <div
      className="home-overlay fixed inset-0 z-[100] bg-slate-950/50"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="home-drawer-enter ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Your Cart</h2>
            <p className="text-xs text-slate-500">
              {entries.reduce((count, entry) => count + entry.quantity, 0)} items
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="mb-4 h-12 w-12 text-slate-300" />
            <h3 className="font-bold text-slate-800">Your cart is empty</h3>
            <p className="mt-1 text-sm text-slate-500">
              Add a product to see it here.
            </p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="mt-5 rounded-lg bg-[#0b2f78] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {entries.map(({ product, quantity }) => (
                <article
                  key={product.id}
                  className="flex gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    className="h-20 w-20 shrink-0 rounded-lg bg-slate-50 object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm font-extrabold text-slate-900">
                      {formatRupees(product.price)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-slate-200">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() =>
                            onChangeQuantity(product.id, quantity - 1)
                          }
                          className="p-1.5 text-slate-500 hover:bg-slate-50"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name} quantity`}
                          onClick={() =>
                            onChangeQuantity(product.id, quantity + 1)
                          }
                          className="p-1.5 text-slate-500 hover:bg-slate-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="border-t border-slate-100 p-5">
              <div className="mb-1 flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatRupees(subtotal)}
                </span>
              </div>
              <p className="mb-4 text-xs text-slate-400">
                Delivery and taxes are calculated at checkout.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContinueShopping();
                }}
                className="w-full rounded-lg bg-[#0b2f78] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
              >
                Continue shopping
              </button>
              <p className="mt-3 text-center text-[11px] text-slate-400">
                Checkout and payment are not connected in this demo.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
