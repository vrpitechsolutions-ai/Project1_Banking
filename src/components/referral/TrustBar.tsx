
import {
  CircleCheck,
  Headset,
  BadgeCheck,
} from "lucide-react";

function TrustBar() {
  return (
    <>
      <style>{`
        .ref-trust-bar {
          width: 100%;
          min-width: 0;
          height: 29px;
          background: #eef0fc;
          border-bottom: 1px solid #d8d8e4;
          font-family: Arial, Helvetica, sans-serif;
          box-sizing: border-box;
        }

        .ref-trust-inner {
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

        .ref-trust-items {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .ref-trust-item {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #626b7b;
          font-size: 12px;
          font-weight: 400;
          white-space: nowrap;
        }

        .ref-trust-item svg {
          width: 15px;
          height: 15px;
          color: #123878;
          flex-shrink: 0;
          stroke-width: 2.2;
        }

        .ref-trust-right {
          display: flex;
          align-items: center;
          gap: 18px;
          white-space: nowrap;
        }

        .ref-payment {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #202638;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .ref-payment-icon {
          width: 17px;
          height: 17px;
          display: block;
          flex-shrink: 0;
        }

        .ref-wallet {
          height: 18px;
          padding-left: 18px;
          border-left: 1px solid #aeb4c2;
          display: flex;
          align-items: center;
          gap: 3px;
          color: #333b4c;
          font-size: 12px;
        }

        .ref-wallet strong {
          color: #092d78;
          font-weight: 700;
        }

        @media (max-width: 1100px) {
          .ref-trust-bar {
            overflow-x: auto;
          }

          .ref-trust-inner {
            width: max-content;
            min-width: 1180px;
            padding: 0 20px;
          }
        }

        @media (max-width: 600px) {
          .ref-trust-inner {
            padding: 0 12px;
          }
        }
      `}</style>

      <div className="ref-trust-bar">
        <div className="ref-trust-inner">
          <div className="ref-trust-items">
            <div className="ref-trust-item">
              <CircleCheck size={15} strokeWidth={2.2} />
              <span>100% Genuine Products</span>
            </div>

            <div className="ref-trust-item">
              <Headset size={15} strokeWidth={2.2} />
              <span>24×7 Customer Support</span>
            </div>

            <div className="ref-trust-item">
              <BadgeCheck size={15} strokeWidth={2.2} />
              <span>Verified Seller Guarantee</span>
            </div>
          </div>

          <div className="ref-trust-right">
            <div className="ref-payment">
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
            </div>

            <div className="ref-wallet">
              <span>Wallet Balance:</span>
              <strong>₹4,500</strong>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default TrustBar;
