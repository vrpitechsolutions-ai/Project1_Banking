
import {
  ShieldCheck,
  Headphones,
  BadgeCheck,
  CreditCard,
} from "lucide-react";

function ReferralFooter() {
  return (
    <>
      <style>{`
        .referral-footer {
          width: 100%;
          min-height: 145px;
          box-sizing: border-box;
          padding: 27px 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          background: #f0f2ff;
          border-top: 1px solid #dfe2f0;
          color: #333746;
          font-family: Arial, Helvetica, sans-serif;
        }

        .referral-footer-left {
          min-width: 0;
          max-width: 460px;
          flex: 1;
        }

        .referral-footer-brand-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 10px;
        }

        .referral-footer-brand {
          margin: 0;
          color: #092c70;
          font-size: 19px;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .referral-footer-gst-badge {
          padding: 4px 9px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #16834c;
          background: #e8f8ee;
          border: 1px solid #bce8cb;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        .referral-footer-copyright {
          margin: 0 0 6px;
          color: #535765;
          font-size: 11px;
          line-height: 1.5;
        }

        .referral-footer-contact {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          color: #777d8e;
          font-size: 11px;
          line-height: 1.5;
        }

        .referral-footer-contact strong {
          color: #222a3b;
          font-weight: 700;
        }

        .referral-footer-contact a {
          color: #777d8e;
          text-decoration: none;
        }

        .referral-footer-contact a:hover {
          color: #092c70;
          text-decoration: underline;
        }

        .referral-footer-dot {
          color: #9297a5;
        }

        .referral-footer-right {
          display: flex;
          align-items: flex-start;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 28px;
        }

        .referral-footer-trust-item {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #424757;
          font-size: 11px;
          white-space: nowrap;
        }

        .referral-footer-trust-item svg {
          display: none;
          width: 14px;
          height: 14px;
          color: #092c70;
        }

        .referral-footer-links {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 9px;
        }

        .referral-footer-links a {
          color: #424757;
          font-size: 11px;
          text-decoration: none;
          white-space: nowrap;
        }

        .referral-footer-links a:hover {
          color: #092c70;
          text-decoration: underline;
        }

        @media (max-width: 1000px) {
          .referral-footer {
            align-items: flex-start;
            flex-direction: column;
            gap: 24px;
          }

          .referral-footer-right {
            width: 100%;
            justify-content: flex-start;
            gap: 20px;
          }
        }

        @media (max-width: 600px) {
          .referral-footer {
            padding: 23px 16px;
            gap: 20px;
          }

          .referral-footer-brand {
            font-size: 17px;
          }

          .referral-footer-right {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
          }

          .referral-footer-trust-item {
            white-space: normal;
            font-size: 10px;
          }

          .referral-footer-links {
            gap: 8px;
          }

          .referral-footer-links a {
            font-size: 10px;
            white-space: normal;
          }

          .referral-footer-contact {
            font-size: 10px;
          }
        }
      `}</style>

      <footer className="referral-footer">
        {/* LEFT CONTENT */}
        <div className="referral-footer-left">
          <div className="referral-footer-brand-row">
            <h2 className="referral-footer-brand">
              Bharat Commerce
            </h2>

            <span className="referral-footer-gst-badge">
              <BadgeCheck size={11} />
              GST Guaranteed
            </span>
          </div>

          <p className="referral-footer-copyright">
            © 2024 Bharat Commerce India Private Limited. All Rights
            Reserved. GST Invoices Guaranteed.
          </p>

          <div className="referral-footer-contact">
            <span>
              Helpline: <strong>+91 1800-200-8899</strong> (24×7)
            </span>

            <span className="referral-footer-dot">•</span>

            <a href="mailto:grievance@bharatcommerce.in">
              grievance@bharatcommerce.in
            </a>
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div className="referral-footer-right">
          <div className="referral-footer-trust-item">
            <ShieldCheck />
            <span>100% Secure Payments</span>
          </div>

          <div className="referral-footer-trust-item">
            <Headphones />
            <span>24×7 Customer Support</span>
          </div>

          <div className="referral-footer-trust-item">
            <BadgeCheck />
            <span>Verified Seller Guarantee</span>
          </div>

          <div className="referral-footer-trust-item">
            <CreditCard />
            <span>UPI &amp; RuPay Accepted</span>
          </div>

          <div className="referral-footer-links">
            <a href="/terms-of-use">
              Terms of Use
            </a>

            <a href="/privacy-policy">
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default ReferralFooter;
