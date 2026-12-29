
import MainNavigation from "./MainNavigation";
import PrimaryNavigation from "./PrimaryNavigation";
import TrustBar from "./TrustBar";

interface ReferralHeaderProps {
  onNavigateHome?: () => void;
  onOpenProfile?: () => void;
  onOpenPayments?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  onOpenFintech?: () => void;
  onSignOut?: () => void;
}

function ReferralHeader({
  onNavigateHome,
  onOpenProfile,
  onOpenPayments,
  onOpenGiftVouchers,
  onOpenBillsUpi,
  onOpenBankAccounts,
  onOpenFintech,
  onSignOut,
}: ReferralHeaderProps) {
  return (
    <>
      <style>{`
        .ref-header-shell,
        .ref-header-shell * {
          box-sizing: border-box;
        }

        .ref-header-shell {
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 0;
          background: #ffffff;
          border: none;
          border-radius: 0;
          overflow: visible;
          position: relative;
          z-index: 1000;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ref-breadcrumb {
          width: 100%;
          height: 36px;
          background: #f8f8fc;
          border: none;
          box-sizing: border-box;
          position: relative;
          z-index: 1;
        }

        .ref-breadcrumb-inner {
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0 30px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #737987;
          font-size: 12px;
          font-weight: 400;
          white-space: nowrap;
          box-sizing: border-box;
        }

        .ref-breadcrumb-separator {
          color: #858995;
          font-size: 16px;
          flex-shrink: 0;
        }

        .ref-breadcrumb-current {
          color: #092d78;
          font-weight: 700;
        }

        @media (max-width: 768px) {
          .ref-header-shell {
            overflow: visible;
            z-index: 1000;
          }

          .ref-breadcrumb {
            height: 36px;
            overflow-x: auto;
            overflow-y: hidden;
            scrollbar-width: none;
          }

          .ref-breadcrumb::-webkit-scrollbar {
            display: none;
          }

          .ref-breadcrumb-inner {
            width: max-content;
            min-width: 100%;
            padding: 0 12px;
            gap: 8px;
          }
        }

        @media (max-width: 380px) {
          .ref-breadcrumb-inner {
            padding: 0 9px;
            font-size: 11px;
          }
        }
      `}</style>

      <header className="ref-header-shell">
        <MainNavigation
          onNavigateHome={onNavigateHome}
          onOpenProfile={onOpenProfile}
          onSignOut={onSignOut}
        />

        <PrimaryNavigation
          onNavigateHome={onNavigateHome}
          onOpenProfile={onOpenProfile}
          onOpenPayments={onOpenPayments}
          onOpenGiftVouchers={onOpenGiftVouchers}
          onOpenBillsUpi={onOpenBillsUpi}
          onOpenBankAccounts={onOpenBankAccounts}
          onOpenFintech={onOpenFintech}
        />

        <TrustBar />

        <div className="ref-breadcrumb">
          <div className="ref-breadcrumb-inner">
            <span>Home</span>
            <span className="ref-breadcrumb-separator">›</span>
            <span>Rewards &amp; Loyalty</span>
            <span className="ref-breadcrumb-separator">›</span>
            <span className="ref-breadcrumb-current">
              Referral Program
            </span>
          </div>
        </div>
      </header>
    </>
  );
}

export default ReferralHeader;
