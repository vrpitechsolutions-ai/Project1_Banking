
import { Share2, ShoppingBag, IndianRupee } from "lucide-react";

function ReferralSteps() {
  return (
    <>
      <style>{`
        .referral-steps-section {
          width: 100%;
          box-sizing: border-box;
          padding: 32px 28px 29px;
          margin-top: 22px;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 13px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }

        .referral-steps-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .referral-steps-eyebrow {
          margin: 0 0 7px;
          color: #092c70;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.6px;
        }

        .referral-steps-title {
          margin: 0 0 5px;
          color: #171923;
          font-size: 19px;
          font-weight: 700;
        }

        .referral-steps-subtitle {
          margin: 0;
          color: #858585;
          font-size: 13px;
          line-height: 1.5;
        }

        .referral-steps-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .referral-steps-connector {
          position: absolute;
          top: 36px;
          left: 16%;
          right: 16%;
          height: 2px;
          background: #d4d4d8;
          z-index: 0;
        }

        .referral-step-card {
          position: relative;
          z-index: 1;
          min-width: 0;
          min-height: 198px;
          padding: 22px 18px 18px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          background: #ffffff;
          border: 1px solid #d5d5d5;
          border-radius: 12px;
        }

        .referral-step-icon {
          width: 51px;
          height: 51px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          color: #ffffff;
        }

        .referral-step-icon svg {
          width: 21px;
          height: 21px;
          stroke-width: 2;
        }

        .referral-step-blue {
          background: #203f91;
        }

        .referral-step-orange {
          background: #ffa915;
          color: #17233c;
        }

        .referral-step-green {
          background: #16834c;
        }

        .referral-step-label {
          margin-top: 14px;
          padding: 2px 11px;
          border-radius: 12px;
          font-size: 11px;
          line-height: 1.3;
          font-weight: 700;
        }

        .referral-step-label-blue {
          color: #173b82;
          background: #eef1f8;
        }

        .referral-step-label-orange {
          color: #805400;
          background: #fff3d9;
        }

        .referral-step-label-green {
          color: #147443;
          background: #e5f7ed;
        }

        .referral-step-card h3 {
          margin: 10px 0 7px;
          color: #171923;
          font-size: 16px;
          font-weight: 700;
        }

        .referral-step-card p {
          max-width: 100%;
          margin: 0;
          color: #666666;
          font-size: 12px;
          line-height: 1.65;
        }

        .referral-step-card p strong {
          color: #292929;
          font-weight: 700;
        }

        @media (max-width: 768px) {
          .referral-steps-section {
            padding: 25px 15px;
          }

          .referral-steps-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .referral-steps-connector {
            display: none;
          }

          .referral-step-card {
            min-height: 190px;
          }

          .referral-steps-title {
            font-size: 18px;
          }

          .referral-steps-subtitle {
            font-size: 12px;
          }
        }
      `}</style>

      <section className="referral-steps-section">
        <div className="referral-steps-heading">
          <p className="referral-steps-eyebrow">
            SIMPLE • TRANSPARENT • INSTANT
          </p>

          <h2 className="referral-steps-title">
            How Bharat Referrals Work
          </h2>

          <p className="referral-steps-subtitle">
            Unlock continuous rewards in three effortless steps across
            Pan-India deliveries.
          </p>
        </div>

        <div className="referral-steps-grid">
          <div className="referral-steps-connector" />

          <div className="referral-step-card">
            <div className="referral-step-icon referral-step-blue">
              <Share2 />
            </div>

            <span className="referral-step-label referral-step-label-blue">
              Step 1
            </span>

            <h3>1. Share Your Link</h3>

            <p>
              Send your unique referral code or QR directly to friends
              and family via WhatsApp, SMS, or social handles.
            </p>
          </div>

          <div className="referral-step-card">
            <div className="referral-step-icon referral-step-orange">
              <ShoppingBag />
            </div>

            <span className="referral-step-label referral-step-label-orange">
              Step 2
            </span>

            <h3>2. Friend Transacts</h3>

            <p>
              Friend signs up and completes their first verified
              e-commerce purchase or books a trusted home service.
            </p>
          </div>

          <div className="referral-step-card">
            <div className="referral-step-icon referral-step-green">
              <IndianRupee />
            </div>

            <span className="referral-step-label referral-step-label-green">
              Step 3
            </span>

            <h3>3. You Both Win!</h3>

            <p>
              You receive <strong>₹250 instant wallet credit.</strong>{" "}
              Your friend enjoys a flat <strong>₹150 discount</strong>{" "}
              on checkout!
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export default ReferralSteps;
