
import MainNavigation from "./MainNavigation";
import PrimaryNavigation from "./PrimaryNavigation";
import TrustBar from "./TrustBar";

function ReferralHeader() {
  return (
    <>
      <style>{`
        .ref-header-shell {
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 0;
          background: #ffffff;
          border: none;
          border-radius: 0;
          overflow: hidden;
          box-sizing: border-box;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ref-breadcrumb {
          width: 100%;
          height: 36px;
          background: #f8f8fc;
          border: none;
          box-sizing: border-box;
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
          box-sizing: border-box;
        }

        .ref-breadcrumb-separator {
          color: #858995;
          font-size: 16px;
        }

        .ref-breadcrumb-current {
          color: #092d78;
          font-weight: 700;
        }

        @media (max-width: 768px) {
          .ref-header-shell {
            width: 100%;
          }

          .ref-breadcrumb-inner {
            padding: 0 12px;
          }
        }
      `}</style>

      <header className="ref-header-shell">
        <MainNavigation />
        <PrimaryNavigation />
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
