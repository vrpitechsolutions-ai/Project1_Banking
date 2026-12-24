
import {
  Grid2X2,
  ShoppingBag,
  Utensils,
  Plane,
  Clapperboard,
  Gamepad2,
} from "lucide-react";

type CategoryId =
  | "all"
  | "shopping"
  | "food"
  | "travel"
  | "entertainment"
  | "gaming";

interface VoucherCategoriesProps {
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
}

const categories = [
  { id: "all", name: "All Cards", count: "140+", icon: Grid2X2 },
  { id: "shopping", name: "Shopping & Fashion", count: "34", icon: ShoppingBag },
  { id: "food", name: "Food & Dining", count: "28", icon: Utensils },
  { id: "travel", name: "Travel & Stays", count: "18", icon: Plane },
  { id: "entertainment", name: "Entertainment & OTT", count: "22", icon: Clapperboard },
  { id: "gaming", name: "Gaming & Apps", count: "", icon: Gamepad2 },
] as const;

export default function VoucherCategories({
  activeCategory,
  onCategoryChange,
}: VoucherCategoriesProps) {
  return (
    <section className="w-full bg-[#F8F8FC] px-3 py-4 sm:px-5 sm:py-5 lg:px-[2.75%]">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6 lg:gap-3">
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = activeCategory === category.id;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(category.id)}
              aria-pressed={isActive}
              className={`flex min-h-[58px] min-w-0 items-center justify-center gap-2 rounded-xl border px-2 py-3 transition-all duration-200 sm:min-h-[62px] sm:gap-2.5 sm:px-3 lg:min-h-[64px] ${
                isActive
                  ? "border-[#173B82] bg-[#173B82] text-white shadow-sm"
                  : "border-[#DFE1E7] bg-white text-[#455064] hover:border-[#173B82] hover:bg-[#F2F5FC]"
              }`}
            >
              <Icon size={18} className="shrink-0" />

              <span className="min-w-0 truncate text-center text-[11px] font-semibold sm:text-[12px]">
                {category.name}
              </span>

              {category.count && (
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold sm:text-[10px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#F1F3F7] text-[#697386]"
                  }`}
                >
                  {category.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
