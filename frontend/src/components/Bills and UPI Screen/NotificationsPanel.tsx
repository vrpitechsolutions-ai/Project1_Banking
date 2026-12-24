
import { useState } from "react";
import {
  WalletCards,
  Truck,
  TriangleAlert,
  CircleCheck,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";

type NotificationCategory = "All" | "Transfers" | "Orders" | "Offers";

const notifications = [
  {
    id: 1,
    category: "Transfers",
    title: "Cashback Credited",
    description: "₹150.00 added to your Bharat Wallet for Jio recharge.",
    time: "12m ago",
    action: "View Passbook",
    icon: WalletCards,
    iconColor: "#176B4B",
    iconBg: "#D1FAE5",
    unread: true,
  },
  {
    id: 2,
    category: "Orders",
    title: "Order Out for Delivery",
    description: "Boat Airdopes 141 arriving by 4:00 PM today via Bharat Express.",
    time: "1h ago",
    action: "Track Delivery",
    icon: Truck,
    iconColor: "#173D79",
    iconBg: "#E4ECFF",
    unread: true,
  },
  {
    id: 3,
    category: "Transfers",
    title: "Bill Due Reminder",
    description: "Tata Power electricity bill ₹1,840 due in 2 days.",
    time: "3h ago",
    action: "Pay Now",
    icon: TriangleAlert,
    iconColor: "#75430E",
    iconBg: "#FFE6C7",
    unread: false,
  },
  {
    id: 4,
    category: "Transfers",
    title: "Bank Account Verified",
    description: "State Bank of India •••• 8291 linked via ₹1 penny drop.",
    time: "Yesterday",
    action: "",
    icon: CircleCheck,
    iconColor: "#176B4B",
    iconBg: "#D1FAE5",
    unread: false,
  },
];

function NotificationsPanel() {
  const [activeTab, setActiveTab] = useState<NotificationCategory>("All");
  const [readNotifications, setReadNotifications] = useState<number[]>([]);

  const filteredNotifications = notifications.filter(
    (notification) =>
      activeTab === "All" || notification.category === activeTab
  );

  const unreadCount = notifications.filter(
    (notification) =>
      notification.unread && !readNotifications.includes(notification.id)
  ).length;

  const markAllAsRead = () => {
    setReadNotifications(notifications.map((item) => item.id));
  };

  return (
    <section className="flex h-fit flex-col overflow-visible bg-white text-[#202638]">
      <header className="flex h-[41px] shrink-0 items-center justify-between border-b border-[#DDE0EA] bg-[#FAFAFF] px-4">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold text-[#252B3A]">
            Notifications
          </h2>
          <span className="rounded-full bg-[#FCE7E7] px-2 py-[3px] text-[10px] font-bold text-[#A8323A]">
            {unreadCount} new
          </span>
        </div>
        <button
          onClick={markAllAsRead}
          className="text-[11px] font-semibold text-[#092F78] transition-colors hover:text-[#F0A000] hover:underline"
        >
          Mark all as read
        </button>
      </header>

      <div className="flex h-[40px] shrink-0 items-center gap-1.5 border-b border-[#DDE0EA] bg-[#FAFAFF] px-4">
        {(["All", "Transfers", "Orders", "Offers"] as NotificationCategory[]).map(
          (tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-3 py-[4px] text-[10px] font-medium transition-colors ${
                activeTab === tab
                  ? "bg-[#092F78] text-white"
                  : "bg-[#E9ECFA] text-[#424A60] hover:bg-[#D7DEF3]"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      <div className="flex h-[34px] shrink-0 items-center justify-between border-b border-[#E1E3EC] bg-[#EDF1FC] px-4">
        <span className="text-[10px] font-semibold text-[#737989]">
          TODAY
        </span>
        <span className="text-[10px] text-[#737989]">3 updates</span>
      </div>

      <div className="flex-none overflow-visible">
        {filteredNotifications
          .filter((notification) => notification.id !== 4)
          .map((notification) => {
            const Icon = notification.icon;
            const isUnread =
              notification.unread &&
              !readNotifications.includes(notification.id);

            return (
              <div
                key={notification.id}
                className={`flex min-h-[99px] items-start gap-3 border-b border-[#E5E7EF] px-3 py-3 ${
                  notification.id === 3 ? "bg-[#F0F3FC]" : "bg-white"
                }`}
              >
                <div
                  className="mt-0.5 flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: notification.iconBg }}
                >
                  <Icon
                    size={16}
                    strokeWidth={2}
                    style={{ color: notification.iconColor }}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] font-bold leading-[17px] text-[#20232C]">
                      {notification.title}
                    </p>
                    <span className="shrink-0 pt-0.5 text-[10px] text-[#777D89]">
                      {notification.time}
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] leading-[16px] text-[#535966]">
                    {notification.description}
                  </p>

                  {notification.action && (
                    <button
                      onClick={() =>
                        setReadNotifications((previous) =>
                          previous.includes(notification.id)
                            ? previous
                            : [...previous, notification.id]
                        )
                      }
                      className={`mt-1 text-[11px] font-semibold transition-colors ${
                        notification.action === "Pay Now"
                          ? "rounded-[4px] bg-[#092F78] px-2 py-[3px] text-white hover:bg-[#17418E]"
                          : "text-[#092F78] hover:text-[#F0A000] hover:underline"
                      }`}
                    >
                      {notification.action === "Pay Now"
                        ? "Pay Now"
                        : `[${notification.action}]`}
                    </button>
                  )}
                </div>

                {isUnread && (
                  <span className="mt-[35px] h-[8px] w-[8px] shrink-0 rounded-full bg-[#092F78]" />
                )}
              </div>
            );
          })}

        {activeTab === "All" && (
          <>
            <div className="flex h-[31px] shrink-0 items-center justify-between border-b border-[#E1E3EC] bg-[#EDF1FC] px-4">
              <span className="text-[10px] font-semibold text-[#737989]">
                EARLIER
              </span>
              <span className="text-[10px] text-[#737989]">
                Past Activity
              </span>
            </div>

            <div className="flex min-h-[65px] items-start gap-3 border-b border-[#E5E7EF] bg-white px-3 py-2">
              <div className="mt-0.5 flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-full bg-[#D1FAE5]">
                <CircleCheck size={16} className="text-[#176B4B]" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12px] font-bold text-[#20232C]">
                    Bank Account Verified
                  </p>
                  <span className="shrink-0 text-[10px] text-[#777D89]">
                    Yesterday
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-[16px] text-[#535966]">
                  State Bank of India •••• 8291 linked via ₹1 penny drop.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <footer className="flex h-[39px] shrink-0 items-center justify-between border-t border-[#DDE0EA] bg-[#EDF1FC] px-3">
        <button className="flex items-center gap-1.5 text-[11px] font-medium text-[#42495A] transition-colors hover:text-[#092F78] hover:underline">
          <SlidersHorizontal size={13} />
          Notification Settings
        </button>
        <button className="flex items-center gap-1 text-[11px] font-semibold text-[#092F78] transition-colors hover:text-[#F0A000] hover:underline">
          View Full Activity Log
          <ArrowRight size={13} />
        </button>
      </footer>
    </section>
  );
}

export default NotificationsPanel;
