
import { Star, CheckCircle2, ArrowRight } from "lucide-react";

export interface VoucherBrand {
  id: number;
  name: string;
  logo: string;
  displayLogo?: string;
  code: string;
  description: string;
  rating: string;
  offer: string;
  cashback: string;
  category: string;
  validity: string;
  amount: number;
  color: string;
  border: string;
  logoColor: string;
}

export type SortOption = "popular" | "rating" | "offers";

interface FeaturedBrandsProps {
  brands: VoucherBrand[];
  selectedBrand: number;
  onSelectBrand: (id: number) => void;
  sortOption: SortOption;
  onSortChange: (value: SortOption) => void;
}

export default function FeaturedBrands({
  brands,
  selectedBrand,
  onSelectBrand,
  sortOption,
  onSortChange,
}: FeaturedBrandsProps) {
  return (
    <section className="w-full min-w-0">
      <div className="mb-3 flex min-h-[68px] flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0E3E9] bg-white px-4 py-3">
        <div>
          <h2 className="text-[15px] font-bold text-[#26364D]">
            Featured Brands in India
          </h2>
          <p className="mt-1 text-[11px] text-[#9299A5]">
            Instant activation & PIN delivered to recipient upon payment
          </p>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-[#737D8D]">
          Sort by:
          <select
            value={sortOption}
            onChange={(event) =>
              onSortChange(event.target.value as SortOption)
            }
            className="h-8 min-w-[125px] rounded-lg border border-[#DDE2E9] bg-[#F9FAFC] px-2 text-[11px] font-semibold text-[#354158] outline-none focus:border-[#173B82]"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Top Rated</option>
            <option value="offers">Best Offers</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-3">
        {brands.map((brand) => {
          const isSelected = selectedBrand === brand.id;

          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => onSelectBrand(brand.id)}
              aria-pressed={isSelected}
              className={`relative flex min-w-0 flex-col rounded-[10px] bg-white p-2 text-left transition-all duration-200 ${
                isSelected
                  ? "border-2 border-[#173B82] shadow-sm"
                  : "border border-[#D0D0D5] hover:border-[#AEB8C8]"
              }`}
            >
              {isSelected && (
                <span className="absolute -top-2 left-2 z-10 flex items-center gap-1 rounded-full bg-[#173B82] px-2 py-1 text-[8px] font-bold text-white">
                  <CheckCircle2 size={10} />
                  SELECTED CARD
                </span>
              )}

              <div
                className="relative flex h-[90px] w-full shrink-0 flex-col justify-between overflow-hidden rounded-lg border px-2.5 py-2"
                style={{
                  backgroundColor: brand.color,
                  borderColor: brand.border,
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="min-w-0 text-[14px] font-extrabold tracking-tight"
                    style={{ color: brand.logoColor }}
                  >
                    {brand.logo}
                  </span>

                  <span
                    className="shrink-0 rounded-md px-1.5 py-1 text-[9px] font-bold"
                    style={{
                      backgroundColor: brand.border,
                      color: "#FFFFFF",
                    }}
                  >
                    {brand.offer}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-1">
                  <span
                    className="min-w-0 text-[9px] font-medium tracking-[1px]"
                    style={{ color: brand.logoColor }}
                  >
                    {brand.code}
                  </span>

                  <span
                    className="shrink-0 rounded-md bg-white/90 px-1.5 py-1 text-[9px] font-semibold"
                    style={{ color: brand.logoColor }}
                  >
                    {brand.validity}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-start justify-between gap-1">
                <h3 className="min-w-0 text-[13px] font-extrabold leading-tight text-[#191D29]">
                  {brand.name}
                </h3>

                <span className="flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-[#20232D]">
                  <Star size={12} fill="#EFAE28" stroke="#EFAE28" />
                  {brand.rating}
                </span>
              </div>

              <p className="mt-1 min-h-[32px] text-[10px] leading-[1.5] text-[#626A76]">
                {brand.description}
              </p>

              <div className="mt-2 flex items-center justify-between gap-1 border-t border-[#E0E0E0] pt-2">
                <span className="min-w-0 rounded-md bg-[#DDF9E9] px-1.5 py-1 text-[9px] font-bold text-[#17633C]">
                  {brand.cashback}
                </span>

                <span
                  className={`flex shrink-0 items-center gap-0.5 text-[10px] font-bold ${
                    isSelected ? "text-[#173B82]" : "text-[#777777]"
                  }`}
                >
                  {isSelected ? "Configuring" : "Select"}
                  <ArrowRight size={11} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
