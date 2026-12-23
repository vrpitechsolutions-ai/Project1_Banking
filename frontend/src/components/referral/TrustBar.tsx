
import { useState } from "react";
import {
  CircleCheck,
  Headset,
  BadgeCheck,
  X,
  Wallet,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

function TrustBar() {
  const [activeInfo, setActiveInfo] = useState("");

  const trustInformation: Record<
    string,
    { title: string; description: string }
  > = {
    genuine: {
      title: "100% Genuine Products",
      description:
        "Bharat Commerce aims to provide genuine products through its seller verification and product quality processes.",
    },
    support: {
      title: "24×7 Customer Support",
      description:
        "Our customer support section helps you with orders, payments, delivery and account-related queries.",
    },
    seller: {
      title: "Verified Seller Guarantee",
      description:
        "Verified seller information helps customers identify sellers who have completed the platform's verification process.",
    },
    payment: {
      title: "RuPay & UPI Accepted",
      description:
        "RuPay and UPI are displayed as supported payment options. Actual payment availability depends on checkout integration.",
    },
    wallet: {
      title: "Your Wallet Balance",
      description:
        "Your currently displayed wallet balance is ₹4,500. Connect the wallet API to retrieve the actual account balance.",
    },
  };

  const openInfo = (name: string) => {
    setActiveInfo((current) =>
      current === name ? "" : name
    );
  };

  const closeInfo = () => {
    setActiveInfo("");
  };

  return (
    <>
      <style>{`
        .ref-trust-bar,
        .ref-trust-bar * {
          box-sizing: border-box;
        }

        .ref-trust-bar {
          width: 100%;
          min-width: 0;
          height: 29px;
          background: #eef0fc;
          border-bottom: 1px solid #d8d8e4;
          font-family: Arial, Helvetica, sans-serif;
          position: relative;
          z-index: 60;
        }

        .ref-trust-inner {
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        /* LEFT TRUST ITEMS */

        .ref-trust-items {
          display: flex;
          align-items: center;
          gap: 24px;
          min-width: 0;
        }

        .ref-trust-item {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #626b7b;
          font-family: inherit;
          font-size: 12px;
          font-weight: 400;
          white-space: nowrap;
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
        }

        .ref-trust-item:hover {
          color: #092d78;
        }

        .ref-trust-item svg {
          width: 15px;
          height: 15px;
          color: #123878;
          flex-shrink: 0;
          stroke-width: 2.2;
        }

        /* RIGHT SECTION */

        .ref-trust-right {
          display: flex;
          align-items: center;
          gap: 18px;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .ref-payment {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #202638;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          border: none;
          padding: 0;
          background: transparent;
          font-family: inherit;
          cursor: pointer;
        }

        .ref-payment:hover {
          color: #092d78;
        }

        .ref-payment-icon {
          width: 17px;
          height: 17px;
          display: block;
          flex-shrink: 0;
        }

        /* WALLET */

        .ref-wallet {
          height: 18px;
          padding-left: 18px;
          border: none;
          border-left: 1px solid #aeb4c2;
          display: flex;
          align-items: center;
          gap: 3px;
          color: #333b4c;
          font-family: inherit;
          font-size: 12px;
          background: transparent;
          cursor: pointer;
        }

        .ref-wallet strong {
          color: #092d78;
          font-weight: 700;
        }

        .ref-wallet:hover strong {
          color: #e8a82b;
        }

        /* FULL SCREEN POPUP BACKDROP */

        .ref-trust-info-backdrop {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(15, 23, 42, 0.35);
        }

        /* INFORMATION POPUP */

        .ref-trust-info {
          position: relative;
          width: 100%;
          max-width: 360px;
          padding: 18px;
          background: #ffffff;
          border: 1px solid #e0e3ed;
          border-radius: 12px;
          box-shadow: 0 15px 45px rgba(0,0,0,0.2);
          z-index: 100000;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ref-trust-info-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 12px;
        }

        .ref-trust-info-title {
          color: #092d78;
          font-size: 15px;
          font-weight: 700;
        }

        .ref-trust-info-close {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 6px;
          background: #eef0fc;
          color: #333b4c;
          cursor: pointer;
          flex-shrink: 0;
        }

        .ref-trust-info-close:hover {
          background: #e1e5f8;
        }

        .ref-trust-info-description {
          margin: 0;
          color: #626b7b;
          font-size: 13px;
          line-height: 1.6;
        }

        .ref-wallet-detail {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 14px;
          padding: 12px;
          border-radius: 7px;
          background: #eef0fc;
          color: #333b4c;
          font-size: 12px;
        }

        .ref-wallet-detail strong {
          color: #092d78;
          font-size: 16px;
        }

        /* TABLET */

        @media (max-width: 1050px) {
          .ref-trust-bar {
            height: 34px;
          }

          .ref-trust-inner {
            padding: 0 20px;
            gap: 16px;
          }

          .ref-trust-items {
            gap: 16px;
          }

          .ref-trust-item,
          .ref-payment,
          .ref-wallet {
            font-size: 11px;
          }

          .ref-trust-right {
            gap: 12px;
          }

          .ref-wallet {
            padding-left: 12px;
          }
        }

        /* MOBILE */

        @media (max-width: 768px) {
          .ref-trust-bar {
            height: 38px;
            overflow-x: auto;
            overflow-y: hidden;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
          }

          .ref-trust-bar::-webkit-scrollbar {
            display: none;
          }

          .ref-trust-inner {
            width: max-content;
            min-width: 100%;
            height: 38px;
            padding: 0 12px;
            justify-content: flex-start;
            gap: 20px;
          }

          .ref-trust-items {
            gap: 18px;
            flex-shrink: 0;
          }

          .ref-trust-right {
            gap: 16px;
            flex-shrink: 0;
          }

          .ref-trust-item,
          .ref-payment,
          .ref-wallet {
            font-size: 11px;
          }

          .ref-trust-info-backdrop {
            padding: 16px;
          }

          .ref-trust-info {
            max-width: 400px;
          }
        }

        @media (max-width: 360px) {
          .ref-trust-inner {
            padding: 0 9px;
            gap: 15px;
          }

          .ref-trust-items {
            gap: 15px;
          }

          .ref-trust-right {
            gap: 13px;
          }

          .ref-trust-item,
          .ref-payment,
          .ref-wallet {
            font-size: 10px;
          }
        }
      `}</style>

      <div className="ref-trust-bar">
        <div className="ref-trust-inner">

          {/* LEFT TRUST ITEMS */}

          <div className="ref-trust-items">

            <button
              type="button"
              className="ref-trust-item"
              onClick={() => openInfo("genuine")}
            >
              <CircleCheck size={15} strokeWidth={2.2} />
              <span>100% Genuine Products</span>
            </button>

            <button
              type="button"
              className="ref-trust-item"
              onClick={() => openInfo("support")}
            >
              <Headset size={15} strokeWidth={2.2} />
              <span>24×7 Customer Support</span>
            </button>

            <button
              type="button"
              className="ref-trust-item"
              onClick={() => openInfo("seller")}
            >
              <BadgeCheck size={15} strokeWidth={2.2} />
              <span>Verified Seller Guarantee</span>
            </button>

          </div>

          {/* RIGHT TRUST ITEMS */}

          <div className="ref-trust-right">

            {/* RUPAY AND UPI */}

            <button
              type="button"
              className="ref-payment"
              onClick={() => openInfo("payment")}
            >
              <svg
                className="ref-payment-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M5 3.5H19.5C20.3 3.5 21 4.2 21 5V8H16.5C14 8 12 10 12 12.5V15.5C12 18 14 20 16.5 20H21V19C21 19.8 20.3 20.5 19.5 20.5H5C3.9 20.5 3 19.6 3 18.5V5.5C3 4.4 3.9 3.5 5 3.5Z"
                  stroke="#F5A623"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                <path
                  d="M21 8H16.5C14 8 12 10 12 12.5V15.5C12 18 14 20 16.5 20H21V8Z"
                  stroke="#F5A623"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                <circle
                  cx="16.5"
                  cy="14"
                  r="1"
                  fill="#F5A623"
                />
              </svg>

              <span>RuPay &amp; UPI Accepted</span>
            </button>

            {/* WALLET BALANCE */}

            <button
              type="button"
              className="ref-wallet"
              onClick={() => openInfo("wallet")}
            >
              <Wallet size={14} />
              <span>Wallet Balance:</span>
              <strong>₹4,500</strong>
            </button>

          </div>
        </div>
      </div>

      {/* POPUP - OUTSIDE TRUST BAR */}

      {activeInfo && trustInformation[activeInfo] && (
        <div
          className="ref-trust-info-backdrop"
          onClick={closeInfo}
        >
          <div
            className="ref-trust-info"
            role="dialog"
            aria-modal="true"
            aria-label={trustInformation[activeInfo].title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ref-trust-info-header">
              <span className="ref-trust-info-title">
                {trustInformation[activeInfo].title}
              </span>

              <button
                type="button"
                className="ref-trust-info-close"
                onClick={closeInfo}
                aria-label="Close information"
              >
                <X size={17} />
              </button>
            </div>

            <p className="ref-trust-info-description">
              {trustInformation[activeInfo].description}
            </p>

            {activeInfo === "wallet" && (
              <div className="ref-wallet-detail">
                <span>Available Balance</span>
                <strong>₹4,500</strong>
              </div>
            )}

            {activeInfo === "payment" && (
              <div className="ref-wallet-detail">
                <CreditCard size={18} />
                <span>RuPay and UPI payment options</span>
              </div>
            )}

            {activeInfo === "seller" && (
              <div className="ref-wallet-detail">
                <ShieldCheck size={18} />
                <span>Seller verification information</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default TrustBar;
