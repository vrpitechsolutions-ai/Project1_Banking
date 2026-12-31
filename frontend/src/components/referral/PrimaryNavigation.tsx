
import { useState } from "react";
import {
  ChevronDown,
  ShieldCheck,
  Menu,
  X,
  Headset,
  CircleHelp,
  MessageCircle,
  FileText,
} from "lucide-react";

interface PrimaryNavigationProps {
  onNavigateHome?: () => void;
  onOpenProfile?: () => void;
  onOpenPayments?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  onOpenFintech?: () => void;
}

function PrimaryNavigation({
  onNavigateHome,
  onOpenProfile,
  onOpenPayments,
  onOpenGiftVouchers,
  onOpenBillsUpi,
  onOpenBankAccounts,
}: PrimaryNavigationProps) {
  const [supportOpen, setSupportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setSupportOpen(false);
  };

  const handleReferralClick = () => {
    closeMobileMenu();

    document
      .getElementById("referral-hub-section")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  const handleNavigation = (section: string) => {
    closeMobileMenu();

    switch (section) {
      case "E-Commerce":
        onNavigateHome?.();
        break;

      case "My Services":
        // Navigate to Payments & Transfers screen
        onOpenPayments?.();
        onOpenBillsUpi?.();
        break;

      case "Profile":
        onOpenProfile?.();
        break;

      case "Payments":
        onOpenPayments?.();
        break;

      case "Gift Vouchers":
        onOpenGiftVouchers?.();
        break;

      case "Bank Accounts":
        onOpenBankAccounts?.();
        break;

      default:
        console.log("Navigation:", section);
    }
  };

  const handleSupportClick = (section: string) => {
    closeMobileMenu();

    console.log("Support:", section);
  };

  return (
    <>
      <style>{`
        .ref-primary-nav,
        .ref-primary-nav * {
          box-sizing: border-box;
        }

        .ref-primary-nav {
          width: 100%;
          min-width: 0;
          height: 41px;
          background: #ffffff;
          border-bottom: 1px solid #d7d7d7;
          font-family: Arial, Helvetica, sans-serif;
          position: relative;
          z-index: 99999;
        }

        .ref-primary-inner {
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          position: relative;
        }

        .ref-primary-links {
          height: 100%;
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .ref-primary-link {
          height: 100%;
          display: flex;
          align-items: center;
          color: #33343b;
          font-family: inherit;
          font-size: 13px;
          font-weight: 400;
          white-space: nowrap;
          cursor: pointer;
          text-decoration: none;
          border: none;
          background: transparent;
          padding: 0;
        }

        .ref-primary-link:hover {
          color: #092d78;
        }

        .ref-active-link {
          height: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          color: #092d78;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
          border: none;
          border-bottom: 3px solid #f3b72d;
          background: transparent;
          padding: 0;
          cursor: pointer;
          font-family: inherit;
        }

        .ref-earn-badge {
          padding: 3px 7px;
          border-radius: 4px;
          background: #fff1d1;
          color: #79520b;
          font-size: 11px;
          font-weight: 700;
        }

        .ref-support-wrapper {
          height: 100%;
          position: relative;
        }

        .ref-support {
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .ref-support-dropdown {
          position: absolute;
          top: calc(100% + 1px);
          left: -12px;
          width: 190px;
          padding: 7px;
          background: #ffffff;
          border: 1px solid #e4e5eb;
          border-radius: 8px;
          box-shadow: 0 8px 22px rgba(0,0,0,0.12);
          z-index: 100001;
        }

        .ref-support-title {
          padding: 8px 10px;
          color: #777777;
          font-size: 11px;
          font-weight: 700;
        }

        .ref-support-option {
          width: 100%;
          min-height: 37px;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 8px 10px;
          border: none;
          border-radius: 5px;
          background: #ffffff;
          color: #33343b;
          font-family: inherit;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
        }

        .ref-support-option:hover {
          background: #eef0fc;
          color: #092d78;
        }

        .ref-cashout {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #777777;
          font-size: 12px;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .ref-cashout-icon {
          color: #269b64;
          flex-shrink: 0;
        }

        .ref-primary-mobile-toggle {
          display: none;
          align-items: center;
          justify-content: center;
          width: 35px;
          height: 35px;
          border: none;
          border-radius: 6px;
          background: #eef0fc;
          color: #092d78;
          cursor: pointer;
          flex-shrink: 0;
        }

        .ref-mobile-menu-backdrop {
          display: none;
        }

        @media (max-width: 1050px) {
          .ref-primary-inner {
            padding: 0 20px;
            gap: 12px;
          }

          .ref-primary-links {
            gap: 20px;
          }

          .ref-cashout {
            font-size: 11px;
          }
        }

        @media (max-width: 768px) {
          .ref-primary-nav {
            height: 43px;
            z-index: 99999;
          }

          .ref-primary-inner {
            height: 43px;
            padding: 0 12px;
            gap: 10px;
          }

          .ref-primary-mobile-toggle {
            display: flex;
            position: relative;
            z-index: 100002;
          }

          .ref-primary-links {
            display: none;
          }

          .ref-mobile-menu-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.38);
            z-index: 99998;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
          }

          .ref-primary-links.mobile-open {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            height: auto;
            max-height: calc(100vh - 150px);
            overflow-y: auto;
            overflow-x: hidden;
            overscroll-behavior: contain;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            padding: 8px 12px 12px;
            background: #ffffff;
            border-bottom: 1px solid #d7d7d7;
            box-shadow: 0 8px 18px rgba(0,0,0,0.16);
            z-index: 100001;
          }

          .ref-primary-links.mobile-open .ref-primary-link,
          .ref-primary-links.mobile-open .ref-active-link {
            width: 100%;
            min-height: 45px;
            height: auto;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            padding: 0 10px;
            border-bottom: 1px solid #eeeeee;
            font-family: inherit;
            font-size: 13px;
            text-align: left;
          }

          .ref-primary-links.mobile-open .ref-active-link {
            border-bottom: 2px solid #f3b72d;
          }

          .ref-primary-links.mobile-open .ref-support-wrapper {
            width: 100%;
            height: auto;
          }

          .ref-primary-links.mobile-open .ref-support {
            min-height: 45px;
            width: 100%;
            padding: 0 10px;
          }

          .ref-primary-links.mobile-open .ref-support-dropdown {
            position: static;
            width: 100%;
            margin-bottom: 8px;
            box-shadow: none;
            border-radius: 5px;
            border: 1px solid #eeeeee;
          }

          .ref-cashout {
            margin-left: auto;
            font-size: 10px;
            gap: 4px;
          }

          .ref-cashout-icon {
            width: 13px;
            height: 13px;
          }
        }

        @media (max-width: 380px) {
          .ref-primary-inner {
            padding: 0 8px;
            gap: 7px;
          }

          .ref-cashout {
            font-size: 9px;
          }
        }
      `}</style>

      {mobileMenuOpen && (
        <div
          className="ref-mobile-menu-backdrop"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      <div className="ref-primary-nav">
        <div className="ref-primary-inner">
          <button
            type="button"
            className="ref-primary-mobile-toggle"
            aria-label={
              mobileMenuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="ref-primary-menu"
            onClick={() => {
              setMobileMenuOpen((current) => !current);
              setSupportOpen(false);
            }}
          >
            {mobileMenuOpen ? (
              <X size={19} />
            ) : (
              <Menu size={19} />
            )}
          </button>

          <nav
            id="ref-primary-menu"
            className={`ref-primary-links ${
              mobileMenuOpen ? "mobile-open" : ""
            }`}
            aria-label="Primary navigation"
          >
            <button
              type="button"
              className="ref-primary-link"
              onClick={() => handleNavigation("E-Commerce")}
            >
              E-Commerce
            </button>

            <button
              type="button"
              className="ref-active-link"
              onClick={handleReferralClick}
              aria-current="page"
            >
              <span>Referral Program</span>
              <span className="ref-earn-badge">
                Earn ₹250
              </span>
            </button>

            <button
              type="button"
              className="ref-primary-link"
              onClick={() => handleNavigation("My Services")}
            >
              My Services
            </button>

            <button
              type="button"
              className="ref-primary-link"
              onClick={() => handleNavigation("Profile")}
            >
              Profile
            </button>

            <div className="ref-support-wrapper">
              <button
                type="button"
                className="ref-primary-link ref-support"
                aria-expanded={supportOpen}
                onClick={() =>
                  setSupportOpen((current) => !current)
                }
              >
                Support
                <ChevronDown size={12} />
              </button>

              {supportOpen && (
                <div className="ref-support-dropdown">
                  <div className="ref-support-title">
                    Customer Support
                  </div>

                  <button
                    type="button"
                    className="ref-support-option"
                    onClick={() =>
                      handleSupportClick("Help Centre")
                    }
                  >
                    <CircleHelp size={15} />
                    Help Centre
                  </button>

                  <button
                    type="button"
                    className="ref-support-option"
                    onClick={() =>
                      handleSupportClick("Contact Us")
                    }
                  >
                    <Headset size={15} />
                    Contact Us
                  </button>

                  <button
                    type="button"
                    className="ref-support-option"
                    onClick={() =>
                      handleSupportClick("FAQs")
                    }
                  >
                    <MessageCircle size={15} />
                    FAQs
                  </button>

                  <button
                    type="button"
                    className="ref-support-option"
                    onClick={() =>
                      handleSupportClick("Terms and Conditions")
                    }
                  >
                    <FileText size={15} />
                    Terms &amp; Conditions
                  </button>
                </div>
              )}
            </div>
          </nav>

          <div className="ref-cashout">
            <ShieldCheck
              className="ref-cashout-icon"
              size={14}
            />
            <span>
              Instant UPI &amp; RuPay Cashout Enabled
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default PrimaryNavigation;
