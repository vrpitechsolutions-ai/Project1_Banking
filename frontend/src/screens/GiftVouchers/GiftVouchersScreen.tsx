
import { useMemo, useState } from "react";

import VoucherHeader from "../../components/GiftVouchers/VoucherHeader";
import VoucherHero from "../../components/GiftVouchers/VoucherHero";
import VoucherCategories from "../../components/GiftVouchers/VoucherCategories";
import FeaturedBrands, {
  type VoucherBrand,
  type SortOption,
} from "../../components/GiftVouchers/FeaturedBrands";
import PersonalizedGifting from "../../components/GiftVouchers/PersonalizedGifting";
import VoucherDetails from "../../components/GiftVouchers/VoucherDetails";
import OrderSummary, {
  type PaymentMethod,
} from "../../components/GiftVouchers/OrderSummary";
import OrderConfirmation from "../../components/GiftVouchers/OrderConfirmation";
import VoucherFooter from "../../components/GiftVouchers/VoucherFooter";

type CategoryId =
  | "all"
  | "shopping"
  | "food"
  | "travel"
  | "entertainment"
  | "gaming";

const brands: VoucherBrand[] = [
  {
    id: 1,
    name: "Amazon Pay",
    logo: "amazon pay",
    code: "•••• 8920",
    description: "Recharge, Bills, Shopping & 10M+ Stores",
    rating: "4.9",
    offer: "Flat 2% Back",
    cashback: "Flat 2% Cashback",
    category: "SHOPPING",
    validity: "Instant PIN",
    amount: 2500,
    color: "#FFF5E9",
    border: "#F4DDBA",
    logoColor: "#A75B22",
  },
  {
    id: 2,
    name: "Flipkart Voucher",
    logo: "Flipkart",
    code: "•••• 4109",
    description: "Fashion, Mobiles, Big Billion Days",
    rating: "4.8",
    offer: "Save 3%",
    cashback: "Flat 3% Instant OFF",
    category: "FASHION",
    validity: "Digital Card",
    amount: 500,
    color: "#EDF5FF",
    border: "#C9DDF6",
    logoColor: "#2456A5",
  },
  {
    id: 3,
    name: "Zomato Food Voucher",
    logo: "zomato",
    code: "FOOD & DINING",
    description: "Valid on Delivery, Dining & Gold Pass",
    rating: "4.9",
    offer: "6% OFF",
    cashback: "Flat 6% OFF",
    category: "FOOD",
    validity: "Fast Delivery",
    amount: 500,
    color: "#FFF1F1",
    border: "#F5D1D1",
    logoColor: "#B52C3B",
  },
  {
    id: 4,
    name: "MakeMyTrip Holiday",
    logo: "make my trip",
    code: "FLIGHTS & STAYS",
    description: "Domestic flights, 5-Star resorts & packages",
    rating: "4.7",
    offer: "8% OFF",
    cashback: "Save 8% Instantly",
    category: "TRAVEL",
    validity: "1 Yr Validity",
    amount: 1000,
    color: "#EEFCF5",
    border: "#BCEBD8",
    logoColor: "#12684C",
  },
  {
    id: 5,
    name: "BookMyShow Pass",
    logo: "book my show",
    code: "MOVIES & EVENTS",
    description: "IMAX, concerts, live plays & sports tickets",
    rating: "4.9",
    offer: "10% OFF",
    cashback: "Flat 10% OFF",
    category: "ENTERTAINMENT",
    validity: "Instant Voucher",
    amount: 500,
    color: "#FAF4FF",
    border: "#E4D5F5",
    logoColor: "#673A91",
  },
  {
    id: 6,
    name: "Google Play Gift Code",
    logo: "Google Play",
    code: "IN-APP RECHARGE",
    description: "BGMI UC, FreeFire Diamonds & Apps",
    rating: "4.8",
    offer: "Zero Fee",
    cashback: "Instant PIN Delivery",
    category: "GAMING",
    validity: "60-Sec PIN",
    amount: 500,
    color: "#F8FAFC",
    border: "#DDE4E9",
    logoColor: "#273747",
  },
  {
    id: 7,
    name: "Croma Digital Card",
    logo: "croma",
    code: "ELECTRONICS",
    description: "Laptops, TVs, ACs & Apple Devices",
    rating: "4.7",
    offer: "5% Cashback",
    cashback: "Flat 5% Cashback",
    category: "ELECTRONICS",
    validity: "Store & Online",
    amount: 1000,
    color: "#ECFCF7",
    border: "#B8EEDF",
    logoColor: "#126B55",
  },
  {
    id: 8,
    name: "Tata CLiQ Luxury",
    logo: "TATA CLiQ",
    code: "LUXURY & FASHION",
    description: "Designer watches, fragrances & apparel",
    rating: "4.8",
    offer: "7% OFF",
    cashback: "Flat 7% Instant OFF",
    category: "FASHION",
    validity: "All Outlets",
    amount: 1000,
    color: "#FFFAE9",
    border: "#F4E6A5",
    logoColor: "#71451F",
  },
  {
    id: 9,
    name: "Reliance Digital",
    logo: "Reliance digital",
    code: "TECH & SMARTPHONES",
    description: "Instant redemption at 550+ mega stores",
    rating: "4.6",
    offer: "4% Back",
    cashback: "Flat 4% Cashback",
    category: "ELECTRONICS",
    validity: "Pan India",
    amount: 1000,
    color: "#EDF5FF",
    border: "#C8DDF7",
    logoColor: "#233E79",
  },
];

const categoryMap: Record<CategoryId, string[]> = {
  all: [],
  shopping: ["SHOPPING", "FASHION", "ELECTRONICS"],
  food: ["FOOD"],
  travel: ["TRAVEL"],
  entertainment: ["ENTERTAINMENT"],
  gaming: ["GAMING"],
};

const getOfferPercentage = (offer: string) => {
  const match = offer.match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number(match[1]) : 0;
};

export default function GiftVouchersScreen() {
  const [selectedBrand, setSelectedBrand] = useState(1);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [sortOption, setSortOption] = useState<SortOption>("popular");

  const [selectedAmount, setSelectedAmount] = useState(2500);
  const [customAmount, setCustomAmount] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [giftDetailsValid, setGiftDetailsValid] = useState(false);

  const [coupon, setCoupon] = useState("GIFTBEST");
  const [couponApplied, setCouponApplied] = useState(true);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("wallet");

  const activeBrand =
    brands.find((brand) => brand.id === selectedBrand) ?? brands[0];

  const displayedBrands = useMemo(() => {
    const filtered = brands.filter((brand) => {
      if (activeCategory === "all") return true;
      return categoryMap[activeCategory].includes(brand.category);
    });

    if (sortOption === "rating") {
      filtered.sort(
        (a, b) => Number(b.rating) - Number(a.rating)
      );
    } else if (sortOption === "offers") {
      filtered.sort(
        (a, b) =>
          getOfferPercentage(b.offer) -
          getOfferPercentage(a.offer)
      );
    }

    return filtered;
  }, [activeCategory, sortOption]);

  const customValue = Number(customAmount);

  const isCustomAmountValid =
    customAmount.trim() === "" ||
    (
      Number.isFinite(customValue) &&
      customValue >= 100 &&
      customValue <= 50000 &&
      customValue % 50 === 0
    );

  const faceValue =
    customAmount.trim() !== "" && isCustomAmountValid
      ? customValue
      : selectedAmount;

  const subtotal = faceValue * quantity;
  const discount = Math.round(subtotal * 0.03);
  const couponDiscount = couponApplied ? 50 : 0;
  const totalSavings = discount + couponDiscount;
  const payable = Math.max(0, subtotal - totalSavings);

  const handleBrandChange = (id: number) => {
    const brand = brands.find((item) => item.id === id);
    if (!brand) return;

    setSelectedBrand(id);
    setSelectedAmount(id === 1 ? 2500 : brand.amount);
    setCustomAmount("");
  };

  const handleCategoryChange = (category: CategoryId) => {
    setActiveCategory(category);

    const categoryBrands =
      category === "all"
        ? brands
        : brands.filter((brand) =>
            categoryMap[category].includes(brand.category)
          );

    if (categoryBrands.length > 0) {
      handleBrandChange(categoryBrands[0].id);
    }
  };

  const handleApplyCoupon = () => {
    setCouponApplied(
      coupon.trim().toUpperCase() === "GIFTBEST"
    );
  };

  const handleProceedToPay = () => {
    if (!isCustomAmountValid) {
      alert(
        "Enter an amount between ₹100 and ₹50,000 in multiples of ₹50."
      );
      return;
    }

    if (!giftDetailsValid) {
      alert("Please complete all recipient and delivery details.");
      return;
    }

    alert(
      `Gift details validated for ${activeBrand.name}. Selected payment method: ${
        paymentMethod === "wallet" ? "Bharat Wallet" : "UPI"
      }. Payment gateway integration is pending.`
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F8F8FC]">
      <VoucherHeader />
      <VoucherHero />

      <VoucherCategories
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
      />

      <main className="w-full px-4 pb-12 sm:px-6 lg:px-[3.1%]">
        <div className="grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(360px,29%)]">

          {/* Left Column */}
          <div className="min-w-0 space-y-6">

            <FeaturedBrands
              brands={displayedBrands}
              selectedBrand={selectedBrand}
              onSelectBrand={handleBrandChange}
              sortOption={sortOption}
              onSortChange={setSortOption}
            />

            <VoucherDetails
              brand={activeBrand}
              selectedAmount={selectedAmount}
              setSelectedAmount={setSelectedAmount}
              customAmount={customAmount}
              setCustomAmount={setCustomAmount}
              quantity={quantity}
              setQuantity={setQuantity}
            />

            <OrderConfirmation />
          </div>

          {/* Right Column */}
          <aside className="min-w-0 space-y-4">
            <PersonalizedGifting
              onValidationChange={setGiftDetailsValid}
            />

            <OrderSummary
              brand={activeBrand}
              quantity={quantity}
              subtotal={subtotal}
              discount={discount}
              coupon={coupon}
              setCoupon={setCoupon}
              couponApplied={couponApplied}
              onApplyCoupon={handleApplyCoupon}
              couponDiscount={couponDiscount}
              totalSavings={totalSavings}
              payable={payable}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              onProceedToPay={handleProceedToPay}
            />
          </aside>
        </div>
      </main>

      <VoucherFooter />
    </div>
  );
}
