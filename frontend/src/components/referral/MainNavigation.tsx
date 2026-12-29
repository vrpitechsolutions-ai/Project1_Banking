
import { useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  Bell,
  ShoppingCart,
  Check,
} from "lucide-react";

interface MainNavigationProps {
  onNavigateHome?: () => void;
  onOpenProfile?: () => void;
  onSignOut?: () => void;
}

function MainNavigation({
  onNavigateHome,
  onOpenProfile,
  onSignOut,
}: MainNavigationProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [activeDropdown, setActiveDropdown] = useState("");
  const [pincode, setPincode] = useState("110001");
  const [newPincode, setNewPincode] = useState("110001");

  const categories = [
    "All Categories",
    "Electronics",
    "Fashion",
    "Groceries",
    "Home & Kitchen",
    "Beauty & Personal Care",
    "Health & Wellness",
  ];

  const toggleDropdown = (name: string) => {
    setActiveDropdown((current) =>
      current === name ? "" : name
    );
  };

  const closeDropdown = () => {
    setActiveDropdown("");
  };

  const handleSearch = () => {
    if (!search.trim()) return;

    console.log("Search:", search.trim());
    console.log("Category:", category);

    closeDropdown();
    // TODO: Connect product search API.
  };

  const handlePincodeSave = () => {
    if (!/^[1-9][0-9]{5}$/.test(newPincode)) {
      alert("Please enter a valid 6-digit pincode.");
      return;
    }

    setPincode(newPincode);
    closeDropdown();
  };

  const handleProfileAction = (action: string) => {
    closeDropdown();

    switch (action) {
      case "My Profile":
        onOpenProfile?.();
        break;

      case "Logout":
        onSignOut?.();
        break;

      case "My Orders":
      case "KYC Details":
        console.log("Profile action:", action);
        break;

      default:
        console.log("Profile action:", action);
    }
  };

  return (
    <>
      <style>{`
        .ref-main-nav,
        .ref-main-nav * {
          box-sizing: border-box;
        }

        .ref-main-nav {
          width: 100%;
          min-height: 69px;
          background: #ffffff;
          border-bottom: 1px solid #d7d7d7;
          font-family: Arial, Helvetica, sans-serif;
          position: relative;
          z-index: 100000;
          overflow: visible;
        }

        .ref-nav-inner {
          width: 100%;
          min-height: 69px;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 18px;
          position: relative;
          overflow: visible;
        }

        .ref-top-row,
        .ref-bottom-row {
          display: contents;
        }

        .ref-logo {
          width: 90px;
          min-width: 90px;
          display: flex;
          align-items: center;
          order: 1;
        }

        .ref-logo-mark {
          display: flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
          cursor: pointer;
        }

        .ref-logo-icon {
          width: 32px;
          height: 32px;
          min-width: 32px;
          border-radius: 6px;
          background: #173b87;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          position: relative;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
        }

        .ref-logo-line {
          width: 17px;
          height: 3px;
          border-radius: 1px;
          background: #ffffff;
        }

        .ref-logo-line.short {
          width: 11px;
          align-self: flex-start;
          margin-left: 7px;
        }

        .ref-logo-accent {
          position: absolute;
          width: 7px;
          height: 4px;
          right: 4px;
          bottom: 5px;
          border-radius: 1px;
          background: #ffb323;
        }

        .ref-logo-text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          line-height: 1.05;
          white-space: nowrap;
        }

        .ref-logo-bharat {
          color: #173b87;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: -0.35px;
        }

        .ref-logo-commerce {
          color: #e8a82b;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: -0.15px;
        }

        .ref-search {
          flex: 1 1 500px;
          width: 500px;
          min-width: 280px;
          max-width: 600px;
          height: 42px;
          display: flex;
          align-items: center;
          border: 1px solid #c5c8d5;
          border-radius: 9px;
          overflow: visible;
          background: #eef0fc;
          position: relative;
          z-index: 2;
          order: 2;
        }

        .ref-category {
          width: 135px;
          min-width: 135px;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          border: none;
          border-right: 1px solid #c5c8d5;
          border-radius: 9px 0 0 9px;
          background: #eef0fc;
          color: #303747;
          font-family: inherit;
          font-size: 12px;
          white-space: nowrap;
          cursor: pointer;
        }

        .ref-search-icon {
          margin-left: 12px;
          flex-shrink: 0;
        }

        .ref-search-input {
          flex: 1;
          width: 0;
          min-width: 0;
          height: 100%;
          padding: 0 9px;
          border: none;
          outline: none;
          box-shadow: none;
          background: transparent;
          color: #333b4c;
          font-family: inherit;
          font-size: 14px;
        }

        .ref-search-input::placeholder {
          color: #7b8090;
          opacity: 1;
        }

        .ref-search-button {
          width: 96px;
          min-width: 96px;
          height: 100%;
          border: none;
          border-radius: 0 8px 8px 0;
          background: #092d78;
          color: #ffffff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .ref-dropdown {
          position: absolute;
          top: calc(100% + 9px);
          right: 0;
          min-width: 190px;
          padding: 7px;
          background: #ffffff;
          border: 1px solid #e2e4eb;
          border-radius: 9px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.14);
          z-index: 100010;
        }

        .ref-category-dropdown {
          left: 0;
          right: auto;
          min-width: 180px;
        }

        .ref-dropdown-item {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 10px 11px;
          border: none;
          border-radius: 6px;
          background: #ffffff;
          color: #303747;
          font-family: inherit;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
        }

        .ref-dropdown-item:hover {
          background: #eef0fc;
          color: #092d78;
        }

        .ref-dropdown-title {
          padding: 8px 10px;
          color: #777a83;
          font-size: 11px;
          font-weight: 600;
        }

        .ref-delivery {
          width: 170px;
          min-width: 170px;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #082d70;
          margin-left: auto;
          position: relative;
          z-index: 3;
          order: 3;
        }

        .ref-delivery-trigger {
          display: flex;
          align-items: center;
          gap: 6px;
          border: none;
          padding: 0;
          background: transparent;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
        }

        .ref-delivery-text {
          display: flex;
          flex-direction: column;
          gap: 1px;
          white-space: nowrap;
        }

        .ref-delivery-label {
          color: #777777;
          font-size: 11px;
          font-weight: 400;
          line-height: 14px;
        }

        .ref-delivery-address {
          color: #242832;
          font-size: 14px;
          font-weight: 600;
          line-height: 17px;
        }

        .ref-pincode-panel {
          width: 235px;
          padding: 14px;
        }

        .ref-pincode-panel p {
          margin: 0 0 10px;
          color: #303747;
          font-size: 12px;
        }

        .ref-pincode-input {
          width: 100%;
          height: 36px;
          padding: 0 10px;
          border: 1px solid #c5c8d5;
          border-radius: 6px;
          outline: none;
          font-family: inherit;
        }

        .ref-pincode-input:focus {
          border-color: #092d78;
        }

        .ref-pincode-save {
          width: 100%;
          height: 34px;
          margin-top: 9px;
          border: none;
          border-radius: 6px;
          background: #092d78;
          color: #ffffff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .ref-notification-wrapper {
          position: relative;
          z-index: 4;
          order: 4;
        }

        .ref-notification {
          position: relative;
          width: 32px;
          min-width: 32px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          background: transparent;
          color: #30343c;
          cursor: pointer;
          padding: 0;
        }

        .ref-notification-dot {
          position: absolute;
          top: 5px;
          right: 2px;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #f5a623;
        }

        .ref-notification-panel {
          width: 260px;
        }

        .ref-notification-message {
          padding: 10px;
          background: #f5f6fc;
          border-radius: 6px;
          color: #303747;
          font-size: 12px;
          line-height: 1.5;
        }

        .ref-cart {
          width: 114px;
          min-width: 114px;
          height: 36px;
          padding: 0 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border: none;
          border-radius: 9px;
          background: #eef0fc;
          color: #092d78;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          order: 5;
        }

        .ref-profile {
          width: 225px;
          min-width: 225px;
          height: 42px;
          padding-left: 11px;
          border-left: 1px solid #c9cbd3;
          display: flex;
          align-items: center;
          gap: 8px;
          position: relative;
          z-index: 5;
          order: 6;
        }

        .ref-profile-trigger {
          display: flex;
          flex: 1;
          min-width: 0;
          align-items: center;
          gap: 8px;
          border: none;
          padding: 0;
          background: transparent;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
        }

        .ref-avatar {
          width: 40px;
          height: 40px;
          min-width: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #183b80;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
        }

        .ref-profile-details {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 1px;
          white-space: nowrap;
        }

        .ref-profile-status {
          color: #777a83;
          font-size: 11px;
          font-weight: 400;
          line-height: 14px;
        }

        .ref-profile-name {
          color: #242832;
          font-size: 14px;
          font-weight: 600;
          line-height: 17px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ref-profile-chevron {
          flex-shrink: 0;
          cursor: pointer;
        }

        @media (max-width: 1050px) {
          .ref-nav-inner {
            padding: 12px 20px;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }

          .ref-top-row {
            display: flex;
            align-items: center;
            width: 100%;
            gap: 12px;
          }

          .ref-bottom-row {
            display: flex;
            align-items: center;
            width: 100%;
            gap: 14px;
          }

          .ref-logo {
            margin-right: auto;
          }

          .ref-search {
            order: 2;
            flex: 1;
            width: auto;
            min-width: 0;
            max-width: none;
          }

          .ref-delivery {
            order: 1;
            width: 170px;
            min-width: 170px;
            margin-left: 0;
          }

          .ref-notification-wrapper {
            order: 1;
          }

          .ref-cart {
            order: 2;
          }

          .ref-profile {
            order: 3;
            width: 40px;
            min-width: 40px;
            padding-left: 0;
            border-left: none;
          }

          .ref-profile-details,
          .ref-profile-chevron {
            display: none;
          }

          .ref-profile-trigger {
            flex: initial;
          }
        }

        @media (max-width: 600px) {
          .ref-nav-inner {
            padding: 10px 12px;
            gap: 10px;
          }

          .ref-top-row {
            gap: 9px;
          }

          .ref-logo {
            width: 90px;
            min-width: 90px;
          }

          .ref-notification {
            width: 30px;
            min-width: 30px;
          }

          .ref-cart {
            width: 38px;
            min-width: 38px;
            height: 36px;
            padding: 0;
          }

          .ref-cart span {
            display: none;
          }

          .ref-profile {
            width: 36px;
            min-width: 36px;
            height: 36px;
          }

          .ref-avatar {
            width: 34px;
            height: 34px;
            min-width: 34px;
            font-size: 11px;
          }

          .ref-bottom-row {
            flex-direction: column;
            align-items: stretch;
            gap: 9px;
          }

          .ref-delivery {
            width: 100%;
            min-width: 0;
            order: 1;
          }

          .ref-delivery-address {
            font-size: 12px;
          }

          .ref-delivery-label {
            font-size: 10px;
          }

          .ref-search {
            width: 100%;
            min-width: 0;
            height: 42px;
            order: 2;
          }

          .ref-category {
            width: 105px;
            min-width: 105px;
            font-size: 10px;
            gap: 2px;
          }

          .ref-search-icon {
            width: 14px;
            margin-left: 7px;
          }

          .ref-search-input {
            padding: 0 5px;
            font-size: 11px;
          }

          .ref-search-input::placeholder {
            font-size: 10px;
          }

          .ref-search-button {
            width: 57px;
            min-width: 57px;
            font-size: 10px;
          }

          .ref-dropdown {
            max-width: calc(100vw - 24px);
          }
        }

        @media (max-width: 360px) {
          .ref-nav-inner {
            padding-left: 8px;
            padding-right: 8px;
            gap: 9px;
          }

          .ref-top-row {
            gap: 6px;
          }

          .ref-logo {
            width: 84px;
            min-width: 84px;
          }

          .ref-category {
            width: 94px;
            min-width: 94px;
            font-size: 9px;
          }

          .ref-search-button {
            width: 49px;
            min-width: 49px;
          }

          .ref-search-input::placeholder {
            font-size: 9px;
          }
        }
      `}</style>

      <header className="ref-main-nav">
        <div className="ref-nav-inner">
          <div className="ref-top-row">
            <div className="ref-logo">
              <button
                type="button"
                className="ref-logo-mark"
                aria-label="Bharat Commerce Home"
                onClick={() => {
                  closeDropdown();
                  onNavigateHome?.();
                }}
                style={{
                  border: "none",
                  padding: 0,
                  background: "transparent",
                }}
              >
                <div className="ref-logo-icon">
                  <span className="ref-logo-line" />
                  <span className="ref-logo-line short" />
                  <span className="ref-logo-line" />
                  <span className="ref-logo-accent" />
                </div>

                <div className="ref-logo-text">
                  <span className="ref-logo-bharat">
                    BHARAT
                  </span>

                  <span className="ref-logo-commerce">
                    COMMERCE
                  </span>
                </div>
              </button>
            </div>

            <div className="ref-notification-wrapper">
              <button
                className="ref-notification"
                type="button"
                aria-label="Notifications"
                aria-expanded={
                  activeDropdown === "notifications"
                }
                onClick={() =>
                  toggleDropdown("notifications")
                }
              >
                <Bell size={19} strokeWidth={1.9} />
                <span className="ref-notification-dot" />
              </button>

              {activeDropdown === "notifications" && (
                <div className="ref-dropdown ref-notification-panel">
                  <div className="ref-dropdown-title">
                    Notifications
                  </div>

                  <div className="ref-notification-message">
                    <strong>
                      Welcome to Bharat Commerce!
                    </strong>
                    <br />
                    Your shopping experience starts here.
                  </div>
                </div>
              )}
            </div>

            <button
              className="ref-cart"
              type="button"
              onClick={() => {
                closeDropdown();
                console.log("Open cart");
              }}
              aria-label="Open shopping cart"
            >
              <ShoppingCart
                size={18}
                strokeWidth={2.2}
              />
              <span>2 | ₹2,499</span>
            </button>

            <div className="ref-profile">
              <button
                type="button"
                className="ref-profile-trigger"
                aria-label="Open profile menu"
                aria-expanded={activeDropdown === "profile"}
                onClick={() => toggleDropdown("profile")}
              >
                <div className="ref-avatar">RS</div>

                <div className="ref-profile-details">
                  <span className="ref-profile-status">
                    Verified Citizen
                  </span>

                  <span className="ref-profile-name">
                    Namaste, Rajesh Sharma
                  </span>
                </div>
              </button>

              <ChevronDown
                className="ref-profile-chevron"
                size={14}
                color="#777777"
                onClick={() => toggleDropdown("profile")}
              />

              {activeDropdown === "profile" && (
                <div className="ref-dropdown">
                  <div className="ref-dropdown-title">
                    My Account
                  </div>

                  {[
                    "My Profile",
                    "My Orders",
                    "KYC Details",
                    "Logout",
                  ].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="ref-dropdown-item"
                      onClick={() =>
                        handleProfileAction(item)
                      }
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="ref-bottom-row">
            <div className="ref-delivery">
              <MapPin
                size={19}
                strokeWidth={2.2}
              />

              <button
                type="button"
                className="ref-delivery-trigger"
                aria-expanded={activeDropdown === "delivery"}
                onClick={() => toggleDropdown("delivery")}
              >
                <div className="ref-delivery-text">
                  <span className="ref-delivery-label">
                    Deliver to
                  </span>

                  <span className="ref-delivery-address">
                    {pincode === "110001"
                      ? "New Delhi 110001"
                      : `Pincode ${pincode}`}
                  </span>
                </div>

                <ChevronDown
                  size={13}
                  color="#777777"
                />
              </button>

              {activeDropdown === "delivery" && (
                <div className="ref-dropdown ref-pincode-panel">
                  <div className="ref-dropdown-title">
                    Delivery Location
                  </div>

                  <p>
                    Enter your delivery pincode
                  </p>

                  <input
                    className="ref-pincode-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPincode}
                    onChange={(e) =>
                      setNewPincode(
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    placeholder="Enter 6-digit pincode"
                  />

                  <button
                    className="ref-pincode-save"
                    type="button"
                    onClick={handlePincodeSave}
                  >
                    Save Pincode
                  </button>
                </div>
              )}
            </div>

            <div className="ref-search">
              <button
                className="ref-category"
                type="button"
                aria-expanded={activeDropdown === "category"}
                onClick={() => toggleDropdown("category")}
              >
                <span>{category}</span>
                <ChevronDown size={13} />
              </button>

              {activeDropdown === "category" && (
                <div className="ref-dropdown ref-category-dropdown">
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="ref-dropdown-item"
                      onClick={() => {
                        setCategory(item);
                        closeDropdown();
                      }}
                    >
                      {item}

                      {category === item && (
                        <Check size={14} />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <Search
                className="ref-search-icon"
                size={17}
                color="#777777"
              />

              <input
                className="ref-search-input"
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Search products, brands and more..."
              />

              <button
                className="ref-search-button"
                type="button"
                onClick={handleSearch}
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default MainNavigation;
