
import { useMemo, useState } from "react";

import VoucherHeader, { type VoucherTab } from "../../components/GiftVouchers/VoucherHeader";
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
  const [activeTab, setActiveTab] = useState<VoucherTab>("gift-cards");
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
      <VoucherHeader activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "gift-cards" && (
        <>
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
        </>
      )}

      {activeTab === "categories" && (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h2 className="text-xl font-bold text-slate-900">All Gift Card Categories</h2>
          <p className="mt-1 text-sm text-slate-600">Select a category to browse instant digital vouchers.</p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {([
              { id: "shopping", name: "Shopping & Fashion", count: "34 Brands", desc: "Amazon, Flipkart, Myntra, Ajio, Tata CLiQ" },
              { id: "food", name: "Food & Dining", count: "28 Brands", desc: "Zomato, Swiggy, Dominos, Starbucks" },
              { id: "travel", name: "Travel & Stays", count: "18 Brands", desc: "MakeMyTrip, Uber, Ola, ClearTrip" },
              { id: "entertainment", name: "Entertainment & OTT", count: "22 Brands", desc: "Netflix, Prime Video, BookMyShow, Spotify" },
              { id: "gaming", name: "Gaming & Apps", count: "15 Brands", desc: "Google Play, Steam, PlayStation, Xbox" },
              { id: "all", name: "All Gift Cards", count: "140+ Brands", desc: "Explore the complete digital voucher catalogue" },
            ] as const).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  handleCategoryChange(cat.id as Parameters<typeof handleCategoryChange>[0]);
                  setActiveTab("gift-cards");
                }}
                className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-[#173B82] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">{cat.name}</span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#173B82]">{cat.count}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{cat.desc}</p>
              </button>
            ))}
          </div>
        </main>
      )}

      {activeTab === "my-vouchers" && (
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <h2 className="text-xl font-bold text-slate-900">My Vouchers</h2>
          <p className="mt-1 text-sm text-slate-600">Your purchased digital gift cards and redemption PINs.</p>
          <div className="mt-6 space-y-4">
            {[
              { brand: "Amazon Pay Gift Card", code: "AMZN-8842-9910-XK2P", pin: "492104", amount: "₹2,000", expiry: "31 Dec 2026", status: "Active" },
              { brand: "Zomato Dining Voucher", code: "ZMT-5521-7734-PL9Q", pin: "118290", amount: "₹1,000", expiry: "15 Nov 2026", status: "Active" },
              { brand: "Flipkart E-Gift Card", code: "FKRT-3310-4421-MN8W", pin: "774120", amount: "₹1,500", expiry: "01 Oct 2026", status: "Redeemed" },
            ].map((v) => (
              <div key={v.code} className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{v.brand}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${v.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {v.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Code: <span className="font-mono font-semibold text-slate-800">{v.code}</span> · PIN: <span className="font-mono font-semibold text-slate-800">{v.pin}</span></p>
                  <p className="mt-0.5 text-xs text-slate-500">Valid till {v.expiry}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-[#173B82]">{v.amount}</span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(v.code)}
                    className="rounded-lg bg-[#173B82] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Copy Code
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {activeTab === "offers" && (
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <h2 className="text-xl font-bold text-slate-900">Exclusive Voucher Offers</h2>
          <p className="mt-1 text-sm text-slate-600">Save up to 15% with instant cashback and promo codes.</p>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { title: "Flat 15% Instant Cashback", code: "FESTIVE15", desc: "Valid on UPI & Bharat Wallet orders above ₹1,000.", badge: "15% OFF" },
              { title: "Extra 5% Off on Dining", code: "DINE5", desc: "Applicable on Zomato, Swiggy & Starbucks vouchers.", badge: "FOOD" },
              { title: "Zero Convenience Fee", code: "ZEROFEE", desc: "No processing fee on all corporate bulk orders.", badge: "BULK" },
              { title: "₹250 Bonus on Travel", code: "TRAVEL250", desc: "Valid on MakeMyTrip & Uber gift cards above ₹5,000.", badge: "TRAVEL" },
            ].map((offer) => (
              <div key={offer.code} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">{offer.badge}</span>
                  <span className="font-mono text-xs font-bold text-[#173B82]">{offer.code}</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{offer.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{offer.desc}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab("gift-cards")}
                  className="mt-4 rounded-lg bg-[#173B82] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Shop Now
                </button>
              </div>
            ))}
          </div>
        </main>
      )}

      {activeTab === "help" && (
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <h2 className="text-xl font-bold text-slate-900">Vouchers Help &amp; FAQs</h2>
          <p className="mt-1 text-sm text-slate-600">Everything you need to know about buying and redeeming digital gift cards.</p>
          <div className="mt-6 space-y-3">
            {[
              { q: "How quickly will I receive my gift card?", a: "Digital vouchers are delivered within 60 seconds via email, SMS, and in the My Vouchers tab." },
              { q: "How do I redeem a gift card?", a: "Copy the 16-digit voucher code and PIN from My Vouchers and enter it at the brand's checkout or wallet section." },
              { q: "Are gift cards refundable?", a: "Once issued, digital gift cards cannot be cancelled or refunded as per RBI & brand policies." },
              { q: "Need more help?", a: "Reach out to our 24x7 support desk at support@bharatcommerce.in or raise a ticket from your Profile." },
            ].map((faq) => (
              <div key={faq.q} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">{faq.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </main>
      )}

      <VoucherFooter />
    </div>
  );
}
