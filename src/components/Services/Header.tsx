
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  Landmark,
  MapPin,
  Search,
  ShoppingCart,
  Wallet,
} from "lucide-react";

type HeaderAction = "notifications" | "help" | "cart";

export default function Header() {
  const [activeAction, setActiveAction] = useState<HeaderAction | null>(null);

  const toggleAction = (action: HeaderAction) => {
    setActiveAction((current) => (current === action ? null : action));

    if (action === "cart") {
      document.getElementById("checkout")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <header className="header">
      <div className="logo">
        <span className="logo-icon"><Landmark size={17} /></span>
        <div>
          <h3>Bharat Commerce & Pay</h3>
          <small>GOVT. APPROVED DIGITAL SYSTEM</small>
        </div>
      </div>

      <div className="delivery">
        <MapPin size={14} />
        <span>
          <small>Deliver to</small>
          <b>New Delhi 110001 <ChevronDown size={10} /></b>
        </span>
      </div>

      <div className="search-box">
        <Search size={13} />
        <input
          aria-label="Search services"
          placeholder="Search recharge, flight tickets, OTT subscriptions, credit cards..."
        />
        <kbd>⌘K</kbd>
      </div>

      <div className="wallet">
        <Wallet size={13} />
        <span>
          <small>Wallet</small>
          <b>₹12,450</b>
        </span>
      </div>

      <div className="header-tools" aria-label="Quick actions">
        <button type="button" aria-label="Notifications, 2 unread" onClick={() => toggleAction("notifications")}>
          <Bell size={14} />
          <span className="notification-count" aria-hidden="true">2</span>
        </button>
        <button type="button" aria-label="Help" onClick={() => toggleAction("help")}>
          <CircleHelp size={14} />
        </button>
        <button type="button" aria-label="Shopping cart" onClick={() => toggleAction("cart")}>
          <ShoppingCart size={14} />
        </button>
        {activeAction && (
          <div className="header-popover" role="status">
            {activeAction === "notifications" && "You’re all caught up—no new notifications."}
            {activeAction === "help" && (
              <>Need help? Call <a href="tel:18001234567">1800-123-4567</a>.</>
            )}
            {activeAction === "cart" && (
              <a href="#checkout" onClick={() => setActiveAction(null)}>
                Review your order at checkout
              </a>
            )}
          </div>
        )}
      </div>

      <div className="profile">
        <img
          className="profile-avatar"
          src="/profile-avatar.png"
          alt="Rajesh Sharma"
        />
        <div>
          <small>Verified Citizen</small>
          <b>Namaste, Rajesh S.</b>
        </div>
      </div>
    </header>
  );
}
