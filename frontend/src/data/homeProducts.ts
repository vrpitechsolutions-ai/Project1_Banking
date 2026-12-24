export type HomeProduct = {
  id: string;
  name: string;
  category:
    | "Audio & Electronics"
    | "Mobiles & Tablets"
    | "Home & Kitchen"
    | "Kitchen & Dining";
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  badge: string;
  delivery: string;
  extraInfo: string;
  purchaseLabel: string;
  image: string;
  imageAlt: string;
};

export const homeProducts: HomeProduct[] = [
  {
    id: "boat-airdopes",
    name: "boAt Airdopes Pro Max Wireless",
    category: "Audio & Electronics",
    description:
      "Wireless earbuds with clear calls, immersive sound, and a portable charging case.",
    price: 1299,
    originalPrice: 3299,
    rating: 4.4,
    reviews: 2087,
    badge: "60% OFF",
    delivery: "Free express delivery (sample offer)",
    extraInfo: "Seller delivery terms apply",
    purchaseLabel: "Buy with 1-Click",
    image: "/products/boat-airdopes.svg",
    imageAlt: "Wireless audio headphones",
  },
  {
    id: "samsung-galaxy",
    name: "Samsung Galaxy 5G (8GB/128GB)",
    category: "Mobiles & Tablets",
    description:
      "A vibrant 5G smartphone with a crisp display, versatile camera, and all-day battery.",
    price: 16499,
    originalPrice: 24999,
    rating: 4.6,
    reviews: 1542,
    badge: "Festive Deal",
    delivery: "Sample delivery estimate · seller terms apply",
    extraInfo: "No-cost EMI availability requires lender approval",
    purchaseLabel: "Buy with EMI",
    image: "/products/samsung-galaxy.svg",
    imageAlt: "Modern smartphone",
  },
  {
    id: "havells-kettle",
    name: "Havells 1.8L Stainless Steel Kettle",
    category: "Home & Kitchen",
    description:
      "A durable stainless-steel electric kettle with a generous 1.8 litre capacity.",
    price: 899,
    originalPrice: 1899,
    rating: 4.3,
    reviews: 984,
    badge: "52% OFF",
    delivery: "Sample free delivery offer",
    extraInfo: "Warranty terms to be confirmed with seller",
    purchaseLabel: "1-Click Buy",
    image: "/products/havells-kettle.svg",
    imageAlt: "Stainless steel electric kettle",
  },
  {
    id: "prestige-cookware",
    name: "Prestige Omega Deluxe Induction 3-Piece Cookware",
    category: "Kitchen & Dining",
    description:
      "An everyday cookware set designed for even heating and induction cooktops.",
    price: 2199,
    originalPrice: 3699,
    rating: 4.5,
    reviews: 731,
    badge: "40% OFF",
    delivery: "Sample free delivery offer",
    extraInfo: "Delivery availability depends on seller and location",
    purchaseLabel: "1-Click Buy",
    image: "/products/prestige-cookware.svg",
    imageAlt: "Three-piece induction cookware set",
  },
];

export const formatRupees = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;
