
import { useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  Bell,
  ShoppingCart,
} from "lucide-react";

function MainNavigation() {
  const [search, setSearch] = useState("");

  const handleSearch = () => {
    if (search.trim()) {
      console.log("Searching:", search);
    }
  };

  return (
    <>
      <style>{`
        .ref-main-nav {
          width: 100%;
          height: 69px;
          padding: 0;
          display: flex;
          align-items: center;
          background: #ffffff;
          border-bottom: 1px solid #d7d7d7;
          font-family: Arial, Helvetica, sans-serif;
          box-sizing: border-box;
        }

        .ref-nav-inner {
          width: 100%;
          max-width: none;
          height: 100%;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 18px;
          box-sizing: border-box;
        }

        /* LOGO */

        .ref-logo {
          width: 90px;
          min-width: 90px;
          display: flex;
          align-items: center;
        }

        .ref-logo-mark {
          display: flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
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

        /* SEARCH */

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
          overflow: hidden;
          background: #eef0fc;
          box-sizing: border-box;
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
          background: #092d78;
          color: #ffffff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        /* DELIVERY */

        .ref-delivery {
          width: 170px;
          min-width: 170px;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #082d70;
          margin-left: auto;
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

        /* NOTIFICATION */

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

        /* CART */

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
        }

        /* PROFILE */

        .ref-profile {
          width: 225px;
          min-width: 225px;
          height: 42px;
          padding-left: 11px;
          border-left: 1px solid #c9cbd3;
          display: flex;
          align-items: center;
          gap: 8px;
          box-sizing: border-box;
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
        }

        /* MEDIUM SCREENS */

        @media (max-width: 1250px) {
          .ref-nav-inner {
            gap: 12px;
          }

          .ref-search {
            min-width: 240px;
          }

          .ref-delivery {
            width: 160px;
            min-width: 160px;
          }

          .ref-profile {
            width: 195px;
            min-width: 195px;
          }
        }

        /* SMALL SCREENS */

        @media (max-width: 1100px) {
          .ref-main-nav {
            overflow-x: auto;
          }

          .ref-nav-inner {
            width: max-content;
            min-width: 1180px;
            padding: 0 20px;
            gap: 18px;
          }

          .ref-delivery {
            margin-left: 0;
          }
        }

        @media (max-width: 600px) {
          .ref-nav-inner {
            padding: 0 12px;
          }
        }
      `}</style>

      <header className="ref-main-nav">
        <div className="ref-nav-inner">

          {/* BHARAT COMMERCE LOGO */}

          <div className="ref-logo">
            <div className="ref-logo-mark">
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
            </div>
          </div>

          {/* SEARCH */}

          <div className="ref-search">

            <button
              className="ref-category"
              type="button"
            >
              All Categories
              <ChevronDown size={13} />
            </button>

            <Search
              className="ref-search-icon"
              size={17}
              color="#737987"
            />

            <input
              className="ref-search-input"
              type="text"
              placeholder="Search products, groceries, doorstep services"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
            />

            <button
              className="ref-search-button"
              type="button"
              onClick={handleSearch}
            >
              Search
            </button>
          </div>

          {/* DELIVERY LOCATION */}

          <div className="ref-delivery">
            <MapPin size={19} strokeWidth={2.2} />

            <div className="ref-delivery-text">
              <span className="ref-delivery-label">
                Deliver to
              </span>

              <span className="ref-delivery-address">
                New Delhi 110001
              </span>
            </div>

            <ChevronDown size={13} color="#777777" />
          </div>

          {/* NOTIFICATION */}

          <button
            className="ref-notification"
            type="button"
            aria-label="Notifications"
          >
            <Bell size={19} strokeWidth={1.9} />
            <span className="ref-notification-dot" />
          </button>

          {/* CART */}

          <button
            className="ref-cart"
            type="button"
          >
            <ShoppingCart size={18} strokeWidth={2.2} />
            <span>2 | ₹2,499</span>
          </button>

          {/* PROFILE */}

          <div className="ref-profile">
            <div className="ref-avatar">
              RS
            </div>

            <div className="ref-profile-details">
              <span className="ref-profile-status">
                Verified Citizen
              </span>

              <span className="ref-profile-name">
                Namaste, Rajesh Sharma
              </span>
            </div>

            <ChevronDown size={14} color="#777777" />
          </div>

        </div>
      </header>
    </>
  );
}

export default MainNavigation;
