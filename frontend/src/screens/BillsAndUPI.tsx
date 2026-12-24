
import { useState } from "react";
import type { ReactNode } from "react";
import {
  Search,
  ScanQrCode,
  Bell,
  Smartphone,
  Zap,
  Droplet,
  ShieldCheck,
  Info,
  X,
  MoreHorizontal,
} from "lucide-react";

import NotificationsPanel from "../components/Bills and UPI Screen/NotificationsPanel";
import StoredWalletPanel from "../components/Bills and UPI Screen/StoredWalletPanel";

function BankAndUPI() {
  const [activeTab, setActiveTab] = useState<"Home" | "Stores" | "Bills & UPI" | "Services" | "Orders">("Home");
  const [search, setSearch] = useState("");
  const [showQrPopup, setShowQrPopup] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showStoredWallet, setShowStoredWallet] = useState(false);

  const normalizedSearch = search.trim().toLowerCase();

  const matches = (value: string) =>
    !normalizedSearch || value.toLowerCase().includes(normalizedSearch);

  const showPanels = showNotifications || showStoredWallet;

  return (
    <div className="relative min-h-screen w-full bg-[#F5F6FB] text-[#202638]">
      {/* HEADER */}
      <header className="relative z-[60] flex h-[60px] w-full min-w-max items-center border-b border-[#E3E5ED] bg-[#FCFCFF] px-[22px]">

        {/* LOGO */}
        <div className="flex w-[172px] shrink-0 items-center gap-3">
          <div className="relative flex h-10 w-10 flex-col items-start justify-center gap-[3px] rounded-xl bg-[#092F78] pl-[9px]">
            <span className="h-[3px] w-[21px] rounded-full bg-white" />
            <span className="h-[3px] w-[21px] rounded-full bg-white" />
            <span className="h-[3px] w-[14px] rounded-full bg-white" />
            <span className="absolute bottom-[7px] right-[6px] h-[6px] w-[6px] rounded-full bg-[#F5A400]" />
          </div>

          <div className="leading-tight">
            <div className="text-[20px] font-extrabold text-[#092F78]">
              BHARAT
            </div>
            <div className="text-[10px] font-bold tracking-[1px] text-[#F5A400]">
              COMMERCE & PAY
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <div className="ml-5 flex h-[38px] w-[272px] shrink-0 items-center gap-2 rounded-lg border border-[#D6D8E1] bg-white px-3 text-[#858995]">
          <Search size={17} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores, bills, or items..."
            className="min-w-0 flex-1 bg-transparent text-sm text-[#202638] outline-none placeholder:text-[#858995]"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-xs text-[#092F78]"
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>

        {/* NAVIGATION */}
        <nav className="ml-6 flex h-full shrink-0 items-center gap-[24px] whitespace-nowrap text-sm text-[#414657]">
          {(["Home", "Stores", "Bills & UPI", "Services", "Orders"] as const).map(
            (label) => (
              <button
                key={label}
                type="button"
                onClick={() => setActiveTab(label)}
                className={`group relative flex h-full cursor-pointer items-center transition-colors hover:text-[#092F78] ${
                  activeTab === label ? "font-semibold text-[#092F78]" : ""
                }`}
              >
                {label}

                <span
                  className={`absolute bottom-[12px] left-0 h-[2px] w-full origin-left bg-[#092F78] transition-transform duration-200 ${
                    activeTab === label ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </button>
            )
          )}
        </nav>

        {/* SCAN QR, NOTIFICATIONS AND STORED WALLET */}
        <div className="ml-[60px] flex shrink-0 items-center gap-4">

          {/* SCAN QR */}
          <button
            onClick={() => setShowQrPopup(true)}
            className="flex h-[34px] shrink-0 items-center gap-2 rounded-lg bg-[#092F78] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#17418E]"
          >
            <ScanQrCode size={16} />
            Scan QR
          </button>

          {/* NOTIFICATIONS */}
          <button
            onClick={() =>
              setShowNotifications((previous) => !previous)
            }
            className="relative flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-[#EEF1F8]"
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell size={20} className="text-[#34405A]" />

            <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#B3262D] text-[10px] font-bold text-white">
              4
            </span>
          </button>

          {/* BHARAT STORED WALLET */}
          <button
            onClick={() =>
              setShowStoredWallet((previous) => !previous)
            }
            className="shrink-0 whitespace-nowrap rounded-md px-2 py-2 text-[13px] font-semibold text-[#092F78] transition-colors hover:bg-[#EEF1F8]"
            aria-label="Bharat Stored Wallet"
            aria-expanded={showStoredWallet}
          >
            Bharat Stored Wallet
          </button>
        </div>
      </header>

      {/* MAIN PAGE */}
      <main className="relative z-0 min-h-[calc(100vh-60px)] w-full space-y-6 px-[60px] py-6">

        {matches("Namaste Rajesh Sharma KYC Verified") && (
          <section className="w-full rounded-xl border border-[#E0E3EC] bg-white px-6 py-6 shadow-sm">
            <div className="flex items-center gap-3">
              <h1 className="text-[26px] font-bold text-[#183B7A]">
                Namaste, Rajesh Sharma
              </h1>

              <span className="flex items-center gap-1 rounded-full bg-[#DDF3E9] px-3 py-1 text-xs font-semibold text-[#397C63]">
                <ShieldCheck size={13} />
                KYC Verified
              </span>
            </div>

            <p className="mt-2 text-sm text-[#777D8D]">
              Default Delivery Address: Indiranagar 100ft Road, Bengaluru,
              Karnataka • 560038
            </p>
          </section>
        )}

        {matches(
          "Recharge Bill Payments Mobile Prepaid Electricity Water Utility"
        ) && (
          <section className="w-full rounded-xl border border-[#E0E3EC] bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#3A4050]">
              Recharge &amp; Bill Payments
            </h2>

            <div className="grid max-w-[728px] grid-cols-4 gap-4">
              {matches("Mobile Prepaid") && (
                <BillTile
                  icon={<Smartphone size={26} />}
                  title="Mobile Prepaid"
                  color="text-[#183B7A]"
                />
              )}

              {matches("Electricity Bill") && (
                <BillTile
                  icon={<Zap size={26} />}
                  title="Electricity Bill"
                  color="text-[#B38A28]"
                />
              )}

              {matches("Water Utility") && (
                <BillTile
                  icon={<Droplet size={26} />}
                  title="Water Utility"
                  color="text-[#4E9A83]"
                />
              )}

              <BillTile
                icon={<MoreHorizontal size={26} />}
                title="More Bills"
                color="text-[#183B7A]"
              />
            </div>
          </section>
        )}

        {matches(
          "Recent Orders Doorstep Deliveries Boat Airdopes 141 True Wireless Earbuds"
        ) && (
          <section className="w-full rounded-xl border border-[#E0E3EC] bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#3A4050]">
              Recent Orders &amp; Doorstep Deliveries
            </h2>

            <div className="flex items-center gap-4 rounded-lg border border-[#E5E7EF] p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#EEF1F7]">
                <img
                  src="/images/boAt Wireless Earbuds Case.png"
                  alt="Boat Airdopes 141 True Wireless Earbuds"
                  className="h-full w-full object-cover"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#333A4B]">
                  Boat Airdopes 141 True Wireless Earbuds
                </p>

                <p className="mt-1 text-xs text-[#858B99]">
                  Dispatched via Bharat Express Logistics • Tracking
                  #BHT-99201
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === "Stores" && (
          <section className="rounded-xl border border-[#DCE0EA] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1B2235]">Bharat Commerce Stores</h2>
            <p className="mt-1 text-xs text-[#777D8D]">Verified partner stores near Indiranagar, Bengaluru</p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: "Bharat Electronics Hub", category: "Electronics & Gadgets", offer: "Up to 10% Cashback via UPI" },
                { name: "FreshMart Superstore", category: "Groceries & Daily Needs", offer: "Free Delivery above ₹499" },
                { name: "UrbanStyle Fashion", category: "Apparel & Footwear", offer: "Flat ₹300 Off on ₹1,999+" },
                { name: "MedPlus Pharmacy", category: "Health & Wellness", offer: "15% Instant Discount" },
              ].map((store) => (
                <div key={store.name} className="rounded-lg border border-[#E2E6F0] p-4 hover:border-[#092F78]">
                  <h3 className="text-sm font-bold text-[#1B2235]">{store.name}</h3>
                  <p className="mt-0.5 text-xs text-[#777D8D]">{store.category}</p>
                  <p className="mt-2 inline-block rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{store.offer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Bills & UPI" && (
          <section className="rounded-xl border border-[#DCE0EA] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1B2235]">Bills &amp; UPI Payments</h2>
            <p className="mt-1 text-xs text-[#777D8D]">Pay utility bills, recharge mobile, or send money via NPCI UPI 2.0</p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {["Mobile Prepaid", "Electricity Bill", "Water Utility", "DTH Recharge", "Broadband / Wi-Fi", "Gas Cylinder", "Credit Card Bill", "FASTag Recharge"].map((bill) => (
                <button
                  key={bill}
                  type="button"
                  onClick={() => setShowStoredWallet(true)}
                  className="rounded-lg border border-[#E2E6F0] bg-[#F8FAFD] p-4 text-left text-sm font-semibold text-[#1B2235] transition hover:border-[#092F78] hover:bg-blue-50"
                >
                  {bill}
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Services" && (
          <section className="rounded-xl border border-[#DCE0EA] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1B2235]">Financial &amp; Utility Services</h2>
            <p className="mt-1 text-xs text-[#777D8D]">Explore banking, insurance, and wealth services</p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "Bharat Gold Vault (24K)", desc: "Buy, sell & store 99.9% pure digital gold starting ₹10." },
                { title: "Instant Personal Credit", desc: "Pre-approved credit line up to ₹1,50,000 with zero paperwork." },
                { title: "UPI AutoPay Mandates", desc: "Manage recurring subscriptions and utility auto-debits." },
              ].map((svc) => (
                <div key={svc.title} className="rounded-lg border border-[#E2E6F0] p-4">
                  <h3 className="text-sm font-bold text-[#1B2235]">{svc.title}</h3>
                  <p className="mt-1 text-xs text-[#777D8D]">{svc.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Orders" && (
          <section className="rounded-xl border border-[#DCE0EA] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1B2235]">My Orders &amp; Doorstep Deliveries</h2>
            <p className="mt-1 text-xs text-[#777D8D]">Track your recent Bharat Commerce orders</p>
            <div className="mt-5 space-y-3">
              {[
                { item: "Boat Airdopes 141 True Wireless Earbuds", tracking: "Tracking #BHT-99201", status: "Out for Delivery", price: "₹1,299" },
                { item: "Prestige Electric Kettle 1.5L", tracking: "Tracking #BHT-98412", status: "Delivered", price: "₹899" },
                { item: "Samsung Galaxy M34 5G", tracking: "Tracking #BHT-97105", status: "Delivered", price: "₹16,499" },
              ].map((order) => (
                <div key={order.tracking} className="flex flex-col justify-between gap-2 rounded-lg border border-[#E2E6F0] p-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-bold text-[#1B2235]">{order.item}</h3>
                    <p className="mt-0.5 text-xs text-[#777D8D]">Dispatched via Bharat Express Logistics · {order.tracking}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#092F78]">{order.price}</span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#092F78]">{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Home" && normalizedSearch &&
          ![
            "Namaste Rajesh Sharma KYC Verified",
            "Recharge Bill Payments Mobile Prepaid Electricity Water Utility",
            "Recent Orders Doorstep Deliveries Boat Airdopes 141 True Wireless Earbuds",
          ].some(matches) && (
            <p className="rounded-lg bg-white p-4 text-sm text-[#777D8D]">
              No matching content found.
            </p>
          )}
      </main>

      {/* OVERLAY */}
      {showPanels && (
        <div
          onClick={() => {
            setShowNotifications(false);
            setShowStoredWallet(false);
          }}
          className="fixed inset-x-0 bottom-0 top-[60px] z-30 bg-[#182033]/30"
        />
      )}

      {/* NOTIFICATIONS PANEL */}
      {showNotifications && (
        <div className="fixed right-[416px] top-[60px] z-[70] h-fit w-[416px] overflow-visible border-r border-t border-[#D9DCE7] bg-[#FCFCFF] shadow-lg">
          <NotificationsPanel />
        </div>
      )}

      {/* STORED WALLET PANEL */}
      {showStoredWallet && (
        <div className="fixed bottom-0 right-0 top-0 z-[80] w-[416px] overflow-hidden border border-[#D9DCE7] bg-white shadow-xl">
          <StoredWalletPanel
            onClose={() => setShowStoredWallet(false)}
          />
        </div>
      )}

      {/* QR SCANNER POPUP */}
      {showQrPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17233B]/45 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-popup-title"
            className="w-full max-w-[380px] rounded-xl border border-[#E0E3EC] bg-white p-6 shadow-[0_12px_35px_rgba(15,30,65,0.25)]"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EDF2FC] text-[#092F78]">
                  <ScanQrCode size={23} />
                </div>

                <div>
                  <h3
                    id="qr-popup-title"
                    className="text-base font-bold text-[#202638]"
                  >
                    QR Scanner
                  </h3>

                  <p className="mt-1 text-xs text-[#858B99]">
                    Bharat Commerce & Pay
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowQrPopup(false)}
                aria-label="Close popup"
                className="rounded-md p-1 text-[#858B99] transition-colors hover:bg-[#F1F3F8] hover:text-[#202638]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="my-5 border-t border-[#E8EAF0]" />

            <div className="flex flex-col items-center py-2 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF3E8] text-[#C47B25]">
                <Info size={30} />
              </div>

              <h4 className="mt-4 text-[15px] font-semibold text-[#303748]">
                QR scanner is not connected yet.
              </h4>

              <p className="mt-2 text-[13px] leading-5 text-[#777D8D]">
                The QR scanning service is currently unavailable. Please try
                again later.
              </p>
            </div>

            <button
              onClick={() => setShowQrPopup(false)}
              className="mt-5 h-10 w-full rounded-lg bg-[#092F78] text-sm font-semibold text-white transition-colors hover:bg-[#17418E]"
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BillTile({
  icon,
  title,
  color,
}: {
  icon: ReactNode;
  title: string;
  color: string;
}) {
  return (
    <button
      onClick={() => window.alert(`${title} selected.`)}
      className="flex h-[90px] flex-col items-center justify-center gap-2 rounded-lg border border-[#E0E3EC] bg-[#F8F9FC] transition-colors hover:border-[#092F78]"
    >
      <span className={color}>{icon}</span>
      <span className="text-sm font-semibold text-[#52596A]">{title}</span>
    </button>
  );
}

export default BankAndUPI;
