
import { useEffect, useRef, useState } from "react";
import {
  Gift,
  Search,
  Wallet,
  Bell,
  Headset,
  ChevronDown,
  LayoutGrid,
  TicketPercent,
  ShoppingBag,
  CreditCard,
  CheckCircle2,
  X,
  Clock,
} from "lucide-react";

export type VoucherTab = "gift-cards" | "categories" | "my-vouchers" | "offers" | "help";

interface VoucherHeaderProps {
  activeTab?: VoucherTab;
  onTabChange?: (tab: VoucherTab) => void;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  time: string;
  type: "offer" | "order" | "payment";
  unread: boolean;
}

export default function VoucherHeader({ activeTab = "gift-cards", onTabChange }: VoucherHeaderProps) {
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 1,
      title: "Special Gift Voucher Offer!",
      message: "Get flat 15% OFF on selected brand vouchers. Grab your offer today!",
      time: "5 min ago",
      type: "offer",
      unread: true,
    },
    {
      id: 2,
      title: "Voucher Order Confirmed",
      message: "Your Amazon Pay gift voucher order has been confirmed successfully.",
      time: "1 hour ago",
      type: "order",
      unread: true,
    },
    {
      id: 3,
      title: "Payment Successful",
      message: "Your payment of ₹2,500 was completed successfully.",
      time: "Yesterday",
      type: "payment",
      unread: false,
    },
  ]);

  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        unread: false,
      }))
    );
  };

  const markAsRead = (id: number) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, unread: false }
          : notification
      )
    );
  };

  const getNotificationIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "offer":
        return <Gift size={17} />;
      case "order":
        return <ShoppingBag size={17} />;
      case "payment":
        return <CreditCard size={17} />;
    }
  };

  const getNotificationColor = (type: NotificationItem["type"]) => {
    switch (type) {
      case "offer":
        return "bg-orange-50 text-orange-600";
      case "order":
        return "bg-blue-50 text-[#173B82]";
      case "payment":
        return "bg-emerald-50 text-emerald-600";
    }
  };

  return (
    <header className="relative z-50 w-full border-b border-gray-100 bg-white">
      <div className="mx-auto flex min-h-[82px] max-w-[1440px] items-center justify-between gap-5 px-6 lg:px-10">

        {/* Brand Logo */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173B82] text-white">
            <Gift size={25} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-[19px] font-extrabold leading-5 text-[#173B82]">
              BharatPay
              <br />
              Vouchers
            </h1>
            <p className="mt-1 text-[8px] font-bold tracking-[1.2px] text-gray-500">
              BHARAT COMMERCE & PAY
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden h-full items-center gap-5 lg:flex">
          <button
            type="button"
            onClick={() => onTabChange?.("gift-cards")}
            className={`flex h-[82px] cursor-pointer items-center gap-2 border-b-[3px] px-1 text-[13px] transition-colors duration-200 ${
              activeTab === "gift-cards"
                ? "border-[#173B82] font-bold text-[#173B82]"
                : "border-transparent font-medium text-gray-600 hover:border-[#173B82] hover:text-[#173B82]"
            }`}
          >
            <Gift size={17} />
            Gift Cards
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.("categories")}
            className={`flex h-[82px] cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] px-1 text-[13px] transition-colors duration-200 ${
              activeTab === "categories"
                ? "border-[#173B82] font-bold text-[#173B82]"
                : "border-transparent font-medium text-gray-600 hover:border-[#173B82] hover:text-[#173B82]"
            }`}
          >
            <LayoutGrid size={16} />
            Categories
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.("my-vouchers")}
            className={`flex h-[82px] cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] px-1 text-[13px] transition-colors duration-200 ${
              activeTab === "my-vouchers"
                ? "border-[#173B82] font-bold text-[#173B82]"
                : "border-transparent font-medium text-gray-600 hover:border-[#173B82] hover:text-[#173B82]"
            }`}
          >
            <Gift size={16} />
            My Vouchers
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.("offers")}
            className={`flex h-[82px] cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] px-1 text-[13px] transition-colors duration-200 ${
              activeTab === "offers"
                ? "border-[#173B82] font-bold text-[#173B82]"
                : "border-transparent font-medium text-gray-600 hover:border-[#173B82] hover:text-[#173B82]"
            }`}
          >
            <TicketPercent size={16} />
            Offers
            <span className="rounded-full bg-[#FBBF24] px-2 py-1 text-[9px] font-extrabold text-[#713F12]">
              15% OFF
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.("help")}
            className={`flex h-[82px] cursor-pointer items-center whitespace-nowrap border-b-[3px] px-1 text-[13px] transition-colors duration-200 ${
              activeTab === "help"
                ? "border-[#173B82] font-bold text-[#173B82]"
                : "border-transparent font-medium text-gray-600 hover:border-[#173B82] hover:text-[#173B82]"
            }`}
          >
            Help
          </button>
        </nav>

        {/* Search */}
        <div className="hidden h-10 min-w-[190px] max-w-[230px] flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-[#F8F9FC] px-3 xl:flex">
          <Search size={17} className="shrink-0 text-gray-400" />
          <input
            type="text"
            placeholder="Search 140+ brand cards"
            className="w-full bg-transparent text-[11px] text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2.5">

          {/* Wallet */}
          <div className="hidden items-center gap-2 rounded-lg border border-[#DCE4F7] bg-[#F0F4FF] px-3 py-2 sm:flex">
            <Wallet size={20} className="text-[#173B82]" />
            <div>
              <p className="text-[8px] font-bold tracking-wide text-gray-500">
                BHARAT WALLET
              </p>
              <p className="text-[13px] font-extrabold text-[#173B82]">
                ₹14,250
              </p>
            </div>
          </div>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => setNotificationOpen((previous) => !previous)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                notificationOpen
                  ? "border-[#173B82] bg-[#F0F4FF] text-[#173B82]"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {notificationOpen && (
              <div className="absolute right-0 top-full z-[100] mt-3 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-[#E4E8F0] bg-white shadow-[0_12px_35px_rgba(20,35,65,0.16)] sm:w-[370px]">

                {/* Dropdown Header */}
                <div className="flex items-center justify-between border-b border-[#EDF0F4] px-4 py-3.5">
                  <div>
                    <h3 className="text-[14px] font-extrabold text-[#26364D]">
                      Notifications
                    </h3>
                    <p className="mt-0.5 text-[10px] text-gray-500">
                      You have {unreadCount} unread notifications
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-[10px] font-bold text-[#173B82] hover:underline"
                      >
                        Mark all as read
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => setNotificationOpen(false)}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-[350px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => markAsRead(notification.id)}
                        className={`flex w-full items-start gap-3 border-b border-[#F0F1F4] px-4 py-3 text-left transition-colors hover:bg-[#F8F9FC] ${
                          notification.unread ? "bg-[#F5F7FF]" : "bg-white"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${getNotificationColor(
                            notification.type
                          )}`}
                        >
                          {getNotificationIcon(notification.type)}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#26364D]">
                              {notification.title}
                            </span>

                            {notification.unread && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#173B82]" />
                            )}
                          </span>

                          <span className="mt-1 block text-[10px] leading-[1.5] text-gray-500">
                            {notification.message}
                          </span>

                          <span className="mt-2 flex items-center gap-1 text-[9px] text-gray-400">
                            <Clock size={11} />
                            {notification.time}
                          </span>
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="flex flex-col items-center px-4 py-10 text-center">
                      <CheckCircle2
                        size={30}
                        className="text-emerald-500"
                      />
                      <p className="mt-2 text-[12px] font-bold text-[#26364D]">
                        You're all caught up!
                      </p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        No new notifications.
                      </p>
                    </div>
                  )}
                </div>

                {/* Dropdown Footer */}
                <div className="border-t border-[#EDF0F4] bg-[#FAFBFD] px-4 py-2.5 text-center">
                  <span className="text-[9px] font-medium text-gray-400">
                    BharatPay Vouchers · Notification Center
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Support */}
          <button
            type="button"
            aria-label="Customer support"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 sm:flex"
          >
            <Headset size={19} />
          </button>

          {/* Profile */}
          <button
            type="button"
            className="flex items-center gap-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#173B82] text-xs font-bold text-white">
              RS
            </span>

            <span className="hidden text-left md:block">
              <span className="block text-[8px] font-bold tracking-wide text-emerald-600">
                ✓ KYC VERIFIED
              </span>
              <span className="block whitespace-nowrap text-[11px] font-bold text-gray-800">
                Namaste, Rajesh S.
              </span>
            </span>

            <ChevronDown
              size={14}
              className="hidden text-gray-500 md:block"
            />
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="px-4 pb-3 xl:hidden">
        <div className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-[#F8F9FC] px-3">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search 140+ brand cards"
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
      </div>
    </header>
  );
}
