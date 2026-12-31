import {
  ArrowRight,
  CircleHelp,
  Zap,
  Infinity,
  Shield,
  Gift,
  Lightbulb,
  CircleDollarSign,
  UsersRound,
  BadgeCheck,
  Banknote,
  Hourglass,
  TrendingUp,
  Clock3,
} from "lucide-react";

import ReferralHeader from "../components/referral/ReferralHeader";
import ReferralHub from "../components/referral/ReferralHub";
import ReferralSteps from "../components/referral/ReferralSteps";
import ReferralTiers from "../components/referral/ReferralTiers";
import ReferralActivity from "../components/referral/ReferralActivity";
import ReferralFAQ from "../components/referral/ReferralFAQ";
import ReferralFooter from "../components/referral/ReferralFooter";

interface ReferralDashboardProps {
  onNavigateHome?: () => void;
  onOpenProfile?: () => void;
  onOpenPayments?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  onOpenFintech?: () => void;
  onSignOut?: () => void;
}

function ReferralDashboard({
  onNavigateHome,
  onOpenProfile,
  onOpenPayments,
  onOpenGiftVouchers,
  onOpenBillsUpi,
  onOpenBankAccounts,
  onOpenFintech,
  onSignOut,
}: ReferralDashboardProps) {
  const scrollToReferralHub = () => {
    document.getElementById("referral-hub-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const showHowItWorks = () => {
    document.getElementById("referral-steps-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      <style>{`
        .referral-page {
          min-height: 100vh;
          background: #faf9ff;
          font-family: Arial, Helvetica, sans-serif;
          padding-bottom: 0;
        }

        .referral-content {
          width: 100%;
          padding: 0 32px;
          margin: 10px auto 0;
          box-sizing: border-box;
        }

        .referral-hero {
          width: 100%;
          min-height: 416px;
          padding: 49px 46px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          background:
            radial-gradient(
              ellipse at 55% 75%,
              rgba(39, 67, 137, 0.30) 0%,
              transparent 43%
            ),
            linear-gradient(
              110deg,
              #1c3888 0%,
              #1a347c 35%,
              #172e6f 62%,
              #0f172b 100%
            );
          border: 1px solid rgba(15, 23, 43, 0.65);
          border-radius: 16px;
          box-shadow: 0 2px 3px rgba(15, 23, 42, 0.12);
          color: #ffffff;
        }

        .referral-hero-left {
          flex: 1;
          min-width: 0;
        }

        .referral-club-badge {
          width: fit-content;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 13px;
          margin-bottom: 23px;
          border: 1px solid rgba(255, 255, 255, 0.20);
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.12);
          color: #ffcf70;
          font-size: 14px;
          font-weight: 600;
        }

        .referral-club-star {
          color: #ffae19;
          font-size: 15px;
        }

        .referral-hero-title {
          margin: 0 0 24px;
          color: #ffffff;
          font-size: 46px;
          line-height: 1.25;
          font-weight: 700;
          letter-spacing: -1.1px;
        }

        .referral-hero-description {
          max-width: 760px;
          margin: 0;
          color: #dce6fb;
          font-size: 19px;
          line-height: 1.7;
        }

        .referral-hero-description strong {
          color: #ffbd45;
          font-weight: 700;
        }

        .referral-hero-description .referral-discount-highlight {
          color: #ffffff;
        }

        .referral-hero-actions {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-top: 32px;
        }

        .referral-invite-button {
          height: 58px;
          min-width: 192px;
          padding: 0 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          border: 1px solid #f5a313;
          border-radius: 9px;
          background: #ffa916;
          color: #111827;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
        }

        .referral-invite-button:hover {
          background: #f5a000;
        }

        .referral-how-button {
          height: 58px;
          min-width: 210px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          border: 1px solid rgba(255, 255, 255, 0.28);
          border-radius: 9px;
          background: rgba(255, 255, 255, 0.10);
          color: #ffffff;
          font-size: 17px;
          font-weight: 600;
          cursor: pointer;
        }

        .referral-how-button:hover {
          background: rgba(255, 255, 255, 0.18);
        }

        .referral-benefits {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 28px;
          margin-top: 31px;
        }

        .referral-benefit {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #cbd8f2;
          font-size: 15px;
          white-space: nowrap;
        }

        .referral-benefit svg {
          color: #ffb21e;
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .referral-hero-right {
          width: 405px;
          flex-shrink: 0;
          position: relative;
          padding-top: 20px;
        }

        .referral-earn-badge {
          position: absolute;
          top: 0;
          right: 24px;
          z-index: 2;
          padding: 7px 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid rgba(245, 163, 19, 0.55);
          border-radius: 20px;
          background: #ffa916;
          color: #18213a;
          font-size: 14px;
          font-weight: 700;
          white-space: nowrap;
        }

        .referral-multiplier-card {
          min-height: 374px;
          padding: 50px 25px 25px;
          box-sizing: border-box;
          border: 1px solid rgba(190, 205, 235, 0.30);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.105);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.05),
            0 3px 8px rgba(0, 0, 0, 0.08);
          text-align: center;
        }

        .referral-gift-wrap {
          width: 105px;
          height: 105px;
          margin: 0 auto 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(4deg);
          border: 1px solid rgba(255, 218, 139, 0.45);
          border-radius: 20px;
          background: linear-gradient(145deg, #ffd77a 0%, #ffad35 100%);
          box-shadow: 0 5px 12px rgba(0, 0, 0, 0.12);
        }

        .referral-gift-wrap svg {
          width: 42px;
          height: 42px;
          color: #173a85;
          transform: rotate(-4deg);
        }

        .referral-reward-amount {
          position: relative;
          width: fit-content;
          margin: -24px auto 9px;
          z-index: 1;
          padding: 5px 13px;
          display: flex;
          align-items: center;
          gap: 4px;
          border: 1px solid #f1f1f1;
          border-radius: 18px;
          background: #ffffff;
          color: #17366f;
          font-size: 15px;
          font-weight: 700;
        }

        .referral-reward-amount svg {
          width: 15px;
          height: 15px;
          color: #f5a623;
          flex-shrink: 0;
        }

        .referral-multiplier-title {
          margin: 0 0 8px;
          color: #ffffff;
          font-size: 22px;
          font-weight: 700;
        }

        .referral-multiplier-description {
          max-width: 350px;
          margin: 0 auto;
          color: #e0e7f7;
          font-size: 15px;
          line-height: 1.5;
        }

        .referral-progress-track {
          width: 100%;
          height: 13px;
          margin-top: 23px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          background: #626778;
        }

        .referral-progress-fill {
          width: 72%;
          height: 100%;
          border-radius: 12px;
          background: #ffa916;
        }

        .referral-progress-labels {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 12px;
          color: #dce6fb;
          font-size: 14px;
        }

        .referral-progress-labels strong {
          color: #FBDECA;
          font-weight: 700;
        }

        .referral-stats-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 22px;
          margin-top: 20px;
          margin-bottom: 20px;
        }

        .referral-stat-card {
          position: relative;
          min-width: 0;
          height: 174px;
          padding: 24px 26px 18px;
          box-sizing: border-box;
          background: #ffffff;
          border: 1px solid #e5e5eb;
          border-radius: 16px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.035);
        }

        .referral-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .referral-stat-label {
          color: #777777;
          font-size: 17px;
          font-weight: 400;
        }

        .referral-stat-icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
        }

        .referrals-icon {
          color: #082e79;
          background: #f0f2ff;
        }

        .successful-icon {
          color: #168b58;
          background: #e7f8ef;
        }

        .earnings-icon {
          color: #16834c;
          background: #eaf8f0;
        }

        .pending-icon {
          color: #e5a000;
          background: #fff8e5;
        }

        .referral-stat-card h3 {
          margin: 12px 0 5px;
          color: #171923;
          font-size: 28px;
          font-weight: 700;
          line-height: 1.2;
        }

        .referral-stat-subtext {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #858585;
          font-size: 16px;
          line-height: 1.4;
        }

        .referral-stat-subtext strong {
          color: #171923;
          font-weight: 700;
        }

        .growth-text {
          color: #187b4d;
        }

        .earnings-card {
          border-left: 5px solid #16a05a;
          padding-left: 25px;
        }

        .referral-earnings-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 12px;
        }

        .earnings-card h3 {
          margin: 0;
          color: #16834c;
          font-size: 28px;
        }

        .referral-transfer-button {
          min-height: 39px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          flex-shrink: 0;
          color: #ffffff;
          background: #082e79;
          border: none;
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .referral-transfer-button:hover {
          background: #061f58;
        }

        .earnings-card .referral-stat-subtext {
          margin-top: 7px;
        }

        .pending-text {
          color: #806000;
        }

        .referral-page > footer {
          margin-top: 20px !important;
        }

        @media (max-width: 1100px) {
          .referral-content {
            padding: 0 20px;
          }

          .referral-hero {
            padding: 38px 30px;
            gap: 25px;
          }

          .referral-hero-title {
            font-size: 38px;
          }

          .referral-hero-description {
            font-size: 16px;
          }

          .referral-hero-right {
            width: 350px;
          }

          .referral-multiplier-card {
            min-height: 330px;
          }

          .referral-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 768px) {
          .referral-content {
            padding: 0 12px;
          }

          .referral-hero {
            padding: 28px 20px;
            flex-direction: column;
            align-items: stretch;
          }

          .referral-hero-right {
            width: 100%;
            max-width: 405px;
            margin: 10px auto 0;
          }

          .referral-hero-title {
            font-size: 32px;
          }

          .referral-hero-description {
            font-size: 14px;
          }

          .referral-hero-actions {
            flex-wrap: wrap;
          }

          .referral-benefits {
            gap: 13px;
          }

          .referral-benefit {
            font-size: 12px;
          }

          .referral-stats-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .referral-stat-card {
            height: 155px;
            padding: 20px;
          }
        }
      `}</style>

      <div className="referral-page">
        <ReferralHeader
          onNavigateHome={onNavigateHome}
          onOpenProfile={onOpenProfile}
          onOpenPayments={onOpenPayments}
          onOpenGiftVouchers={onOpenGiftVouchers}
          onOpenBillsUpi={onOpenBillsUpi}
          onOpenBankAccounts={onOpenBankAccounts}
          onOpenFintech={onOpenFintech}
          onSignOut={onSignOut}
        />

        <main className="referral-content">
          <section className="referral-hero">
            <div className="referral-hero-left">
              <div className="referral-club-badge">
                <span className="referral-club-star">✹</span>
                <span>
                  BHARAT REWARDS CLUB • EXCLUSIVE ACCESS
                </span>
              </div>

              <h1 className="referral-hero-title">
                Invite Friends.
                <br />
                Earn Rewards.
              </h1>

              <p className="referral-hero-description">
                Share the love for Bharat Commerce. Get{" "}
                <strong>₹250 instant cash</strong> in your wallet
                <br className="desktop-break" />
                for every friend who signs up and makes their first
                order or service booking.
                <br />
                Plus, they get{" "}
                <strong className="referral-discount-highlight">
                  ₹150 off!
                </strong>
              </p>

              <div className="referral-hero-actions">
                <button
                  type="button"
                  className="referral-invite-button"
                  onClick={scrollToReferralHub}
                >
                  Invite Now
                  <ArrowRight size={19} />
                </button>

                <button
                  type="button"
                  className="referral-how-button"
                  onClick={showHowItWorks}
                >
                  <CircleHelp size={18} />
                  How it works
                </button>
              </div>

              <div className="referral-benefits">
                <div className="referral-benefit">
                  <Zap size={16} />
                  <span>Instant UPI payout</span>
                </div>

                <div className="referral-benefit">
                  <Infinity size={16} />
                  <span>Unlimited referrals</span>
                </div>

                <div className="referral-benefit">
                  <Shield size={16} />
                  <span>RBI-compliant wallet</span>
                </div>
              </div>
            </div>

            <div className="referral-hero-right">
              <div className="referral-earn-badge">
                <Lightbulb size={15} />
                Earn Up to ₹10,000 / month
              </div>

              <div className="referral-multiplier-card">
                <div className="referral-gift-wrap">
                  <Gift strokeWidth={2.2} />
                </div>

                <div className="referral-reward-amount">
                  <CircleDollarSign size={15} />
                  <span>₹250</span>
                </div>

                <h2 className="referral-multiplier-title">
                  Your Referral Multiplier
                </h2>

                <p className="referral-multiplier-description">
                  You're in Silver Tier. Each valid join earns ₹250
                  flat + 5% cashback on personal purchases.
                </p>

                <div className="referral-progress-track">
                  <div className="referral-progress-fill" />
                </div>

                <div className="referral-progress-labels">
                  <span>18 Referrals Active</span>
                  <strong>7 to Gold Tier</strong>
                </div>
              </div>
            </div>
          </section>

          <div id="referral-hub-section">
            <ReferralHub />
          </div>

          <section className="referral-stats-grid">
            <div className="referral-stat-card">
              <div className="referral-stat-top">
                <span className="referral-stat-label">
                  Total Referrals
                </span>

                <div className="referral-stat-icon referrals-icon">
                  <UsersRound size={21} strokeWidth={2.2} />
                </div>
              </div>

              <h3>24 Friends</h3>

              <div className="referral-stat-subtext growth-text">
                <TrendingUp size={16} strokeWidth={2.4} />
                <span>+3 this week</span>
              </div>
            </div>

            <div className="referral-stat-card">
              <div className="referral-stat-top">
                <span className="referral-stat-label">
                  Successful Joins
                </span>

                <div className="referral-stat-icon successful-icon">
                  <BadgeCheck size={22} strokeWidth={2} />
                </div>
              </div>

              <h3>18 Completed</h3>

              <div className="referral-stat-subtext">
                <strong>75%</strong>
                <span>conversion rate</span>
              </div>
            </div>

            <div className="referral-stat-card earnings-card">
              <div className="referral-stat-top">
                <span className="referral-stat-label">
                  Total Earnings
                </span>

                <div className="referral-stat-icon earnings-icon">
                  <Banknote size={22} strokeWidth={2.1} />
                </div>
              </div>

              <div className="referral-earnings-row">
                <h3>₹4,500</h3>

                <button
                  type="button"
                  className="referral-transfer-button"
                  onClick={() =>
                    alert("Transfer feature will be available soon.")
                  }
                >
                  Transfer
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="referral-stat-subtext">
                Direct to UPI / Bharat Wallet
              </div>
            </div>

            <div className="referral-stat-card">
              <div className="referral-stat-top">
                <span className="referral-stat-label">
                  Pending Rewards
                </span>

                <div className="referral-stat-icon pending-icon">
                  <Hourglass size={21} strokeWidth={2.1} />
                </div>
              </div>

              <h3>₹1,500</h3>

              <div className="referral-stat-subtext pending-text">
                <Clock3 size={16} strokeWidth={2} />
                <span>6 friends awaiting first order</span>
              </div>
            </div>
          </section>

          <div id="referral-steps-section">
            <ReferralSteps />
          </div>

          <ReferralTiers />

          <ReferralActivity />

          <ReferralFAQ />
        </main>

        <ReferralFooter />
      </div>
    </>
  );
}

export default ReferralDashboard;