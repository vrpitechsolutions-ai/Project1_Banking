
import {
  Check,
  X,
  LockKeyhole,
  CircleCheck,
} from "lucide-react";

function ReferralTiers() {
  return (
    <>
      <style>{`
        .referral-tiers-section {
          width: 100%;
          box-sizing: border-box;
          margin-top: 22px;
          padding: 38px 36px 40px;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 14px;
          box-shadow: 0 1px 3px rgba(15,23,42,.04);
        }

        .referral-tiers-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
        }

        .referral-tiers-eyebrow {
          margin: 0 0 7px;
          color: #e9a323;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .6px;
        }

        .referral-tiers-title {
          margin: 0 0 5px;
          color: #171923;
          font-size: 23px;
          font-weight: 700;
        }

        .referral-tiers-subtitle {
          margin: 0;
          color: #858585;
          font-size: 16px;
          line-height: 1.5;
        }

        /* SILVER MEMBER CARD */
        .referral-current-member {
          min-width: 280px;
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 13px;
          box-sizing: border-box;
          background: #eef0ff;
          border: 1px solid #c9cce0;
          border-radius: 15px;
        }

        .referral-member-icon {
          width: 58px;
          height: 58px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #dce2ed;
          overflow: hidden;
        }

        .referral-member-icon img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .referral-member-details {
          min-width: 0;
        }

        .referral-member-name {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 3px;
          color: #092c70;
          font-size: 18px;
          font-weight: 700;
        }

        .referral-member-level {
          padding: 3px 10px;
          border-radius: 10px;
          color: #173b82;
          background: #dce4f7;
          font-size: 13px;
          font-weight: 600;
        }

        .referral-member-count {
          color: #777;
          font-size: 15px;
        }

        /* PROGRESS */
        .referral-tier-progress {
          padding: 19px 18px 17px;
          margin-bottom: 35px;
          background: #f0f1fb;
          border: 1px solid #d1d3e4;
          border-radius: 14px;
        }

        .referral-tier-progress-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 11px;
          font-size: 14px;
          font-weight: 600;
        }

        .referral-tier-progress-count {
          color: #092c70;
        }

        .referral-tier-progress-bonus {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #88600d;
        }

        .referral-tier-progress-track {
          width: 100%;
          height: 14px;
          overflow: hidden;
          background: #dce0f3;
          border-radius: 20px;
        }

        .referral-tier-progress-fill {
          width: 72%;
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(
            90deg,
            #092c70 0%,
            #f5a51a 55%,
            #ffdbb4 100%
          );
        }

        /* TIER CARDS */
        .referral-tier-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 27px;
          align-items: stretch;
        }

        .referral-tier-card {
          position: relative;
          min-width: 0;
          min-height: 270px;
          padding: 24px 22px 18px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border: 1px solid #d5d5d5;
          border-radius: 13px;
        }

        .referral-tier-card.silver {
          border: 2px solid #092c70;
          box-shadow: 0 2px 5px rgba(9,44,112,.12);
        }

        .referral-tier-card.gold {
          border-color: #e8b331;
          background: #fffefa;
        }

        .referral-active-badge {
          position: absolute;
          top: -13px;
          left: 50%;
          transform: translateX(-50%);
          padding: 4px 15px;
          white-space: nowrap;
          color: #ffffff;
          background: #092c70;
          border-radius: 15px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .3px;
        }

        .referral-tier-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 19px;
        }

        .referral-tier-name {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }

        .bronze .referral-tier-name {
          color: #79401e;
        }

        .silver .referral-tier-name {
          color: #273241;
        }

        .gold .referral-tier-name {
          color: #a75d15;
        }

        .referral-tier-range {
          padding: 4px 11px;
          border-radius: 15px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .bronze .referral-tier-range {
          color: #75401c;
          background: #fff3c8;
        }

        .silver .referral-tier-range {
          color: #333d4b;
          background: #e8edf2;
        }

        .gold .referral-tier-range {
          color: #81440c;
          background: #fff2c5;
        }

        .referral-tier-price {
          margin-bottom: 18px;
          color: #171923;
          font-size: 23px;
          font-weight: 700;
        }

        .silver .referral-tier-price {
          color: #092c70;
        }

        .gold .referral-tier-price {
          color: #805400;
        }

        .referral-tier-price span {
          color: #858585;
          font-size: 13px;
          font-weight: 400;
        }

        .referral-tier-benefits {
          display: flex;
          flex-direction: column;
          gap: 9px;
          flex: 1;
        }

        .referral-tier-benefit {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #555;
          font-size: 13px;
          line-height: 1.45;
        }

        .referral-tier-benefit svg {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .referral-benefit-available svg {
          color: #22975e;
        }

        .referral-benefit-unavailable {
          color: #929292;
        }

        .referral-benefit-unavailable svg {
          color: #999;
        }

        .referral-tier-benefit strong {
          color: #444;
          font-weight: 700;
        }

        .referral-tier-footer {
          min-height: 38px;
          margin-top: 20px;
          padding-top: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-top: 1px solid #d7d7d7;
          font-size: 14px;
          font-weight: 700;
          text-align: center;
        }

        .bronze .referral-tier-footer {
          color: #21834f;
        }

        .silver .referral-tier-footer {
          color: #092c70;
        }

        .gold .referral-tier-footer {
          color: #89600d;
        }

        .referral-tier-footer svg {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
        }

        @media (max-width: 1050px) {
          .referral-tier-cards {
            gap: 16px;
          }

          .referral-tier-card {
            padding: 23px 16px 16px;
          }

          .referral-tier-name {
            font-size: 18px;
          }

          .referral-tier-range {
            font-size: 11px;
          }
        }

        @media (max-width: 768px) {
          .referral-tiers-section {
            padding: 25px 15px;
          }

          .referral-tiers-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .referral-current-member {
            width: 100%;
            min-width: 0;
          }

          .referral-tiers-title {
            font-size: 21px;
          }

          .referral-tiers-subtitle {
            font-size: 13px;
          }

          .referral-tier-progress-info {
            flex-direction: column;
            align-items: flex-start;
          }

          .referral-tier-cards {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .referral-tier-card {
            min-height: 260px;
          }
        }
      `}</style>

      <section className="referral-tiers-section">
        <div className="referral-tiers-header">
          <div>
            <p className="referral-tiers-eyebrow">
              LEVEL UP PROGRAM
            </p>

            <h2 className="referral-tiers-title">
              Tier Benefits &amp; Milestones
            </h2>

            <p className="referral-tiers-subtitle">
              Higher tiers unlock boosted payouts, shopping cashback,
              and priority concierge support.
            </p>
          </div>

          {/* CUSTOM SILVER TROPHY LOGO */}
          <div className="referral-current-member">
            <div className="referral-member-icon">
              <img
                src="/images/silver-member-logo.png"
                alt="Silver Member Trophy"
              />
            </div>

            <div className="referral-member-details">
              <div className="referral-member-name">
                Silver Member
                <span className="referral-member-level">
                  Level 2
                </span>
              </div>

              <div className="referral-member-count">
                18 Successful Joins
              </div>
            </div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="referral-tier-progress">
          <div className="referral-tier-progress-info">
            <span className="referral-tier-progress-count">
              Progress to Gold Tier: 18 / 25 referrals
            </span>

            <span className="referral-tier-progress-bonus">
              <LockKeyhole size={14} />
              7 more to unlock ₹1,000 Milestone Bonus
            </span>
          </div>

          <div
            className="referral-tier-progress-track"
            role="progressbar"
            aria-valuenow={18}
            aria-valuemin={0}
            aria-valuemax={25}
            aria-label="Progress to Gold Tier"
          >
            <div className="referral-tier-progress-fill" />
          </div>
        </div>

        {/* BRONZE, SILVER AND GOLD */}
        <div className="referral-tier-cards">
          <div className="referral-tier-card bronze">
            <div className="referral-tier-card-header">
              <h3 className="referral-tier-name">Bronze Tier</h3>
              <span className="referral-tier-range">1–5 Referrals</span>
            </div>

            <div className="referral-tier-price">
              ₹150 <span>/ referral</span>
            </div>

            <div className="referral-tier-benefits">
              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>Instant Wallet Cashout</span>
              </div>

              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>Standard 24×7 In-app Support</span>
              </div>

              <div className="referral-tier-benefit referral-benefit-unavailable">
                <X />
                <span>Cashback on Personal Orders</span>
              </div>
            </div>

            <div className="referral-tier-footer">
              <CircleCheck />
              Unlocked &amp; Completed
            </div>
          </div>

          <div className="referral-tier-card silver">
            <div className="referral-active-badge">
              CURRENT ACTIVE TIER
            </div>

            <div className="referral-tier-card-header">
              <h3 className="referral-tier-name">Silver Tier</h3>
              <span className="referral-tier-range">6–20 Referrals</span>
            </div>

            <div className="referral-tier-price">
              ₹250 <span>/ referral</span>
            </div>

            <div className="referral-tier-benefits">
              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>
                  <strong>₹250 Instant Reward</strong> per joined friend
                </span>
              </div>

              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>
                  <strong>5% Extra Cashback</strong> on your purchases
                </span>
              </div>

              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>Priority WhatsApp Support</span>
              </div>
            </div>

            <div className="referral-tier-footer">
              Active Benefits Applied
            </div>
          </div>

          <div className="referral-tier-card gold">
            <div className="referral-tier-card-header">
              <h3 className="referral-tier-name">Gold Tier</h3>
              <span className="referral-tier-range">21+ Referrals</span>
            </div>

            <div className="referral-tier-price">
              ₹350 <span>/ referral</span>
            </div>

            <div className="referral-tier-benefits">
              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>
                  <strong>₹350 Max Payout</strong> per referral
                </span>
              </div>

              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>Dedicated VIP Concierge Manager</span>
              </div>

              <div className="referral-tier-benefit referral-benefit-available">
                <Check />
                <span>
                  <strong>₹2,000 Festive Bonus Voucher</strong>
                </span>
              </div>
            </div>

            <div className="referral-tier-footer">
              <LockKeyhole />
              7 Referrals Remaining
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default ReferralTiers;
