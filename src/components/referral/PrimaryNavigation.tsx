
import { ChevronDown, ShieldCheck } from "lucide-react";

function PrimaryNavigation() {
  return (
    <>
      <style>{`
        .ref-primary-nav {
          width: 100%;
          min-width: 0;
          height: 41px;
          background: #ffffff;
          border-bottom: 1px solid #d7d7d7;
          font-family: Arial, Helvetica, sans-serif;
          box-sizing: border-box;
        }

        .ref-primary-inner {
          width: 100%;
          max-width: none;
          height: 100%;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          box-sizing: border-box;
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
          font-size: 13px;
          font-weight: 400;
          white-space: nowrap;
          cursor: pointer;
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
          border-bottom: 3px solid #f3b72d;
        }

        .ref-earn-badge {
          padding: 3px 7px;
          border-radius: 4px;
          background: #fff1d1;
          color: #79520b;
          font-size: 11px;
          font-weight: 700;
        }

        .ref-support {
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .ref-cashout {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #777777;
          font-size: 12px;
          white-space: nowrap;
        }

        .ref-cashout-icon {
          color: #269b64;
          flex-shrink: 0;
        }

        @media (max-width: 1100px) {
          .ref-primary-nav {
            overflow-x: auto;
          }

          .ref-primary-inner {
            width: max-content;
            min-width: 1180px;
            padding: 0 20px;
          }
        }

        @media (max-width: 600px) {
          .ref-primary-inner {
            padding: 0 12px;
          }
        }
      `}</style>

      <div className="ref-primary-nav">
        <div className="ref-primary-inner">
          <nav className="ref-primary-links">
            <span className="ref-primary-link">
              E-Commerce
            </span>

            <div className="ref-active-link">
              <span>Referral Program</span>

              <span className="ref-earn-badge">
                Earn ₹250
              </span>
            </div>

            <span className="ref-primary-link">
              My Services
            </span>

            <span className="ref-primary-link">
              Profile
            </span>

            <span className="ref-primary-link ref-support">
              Support
              <ChevronDown size={12} />
            </span>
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
