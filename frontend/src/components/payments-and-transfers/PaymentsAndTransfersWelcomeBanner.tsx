import { formatINR } from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersWelcomeBannerProps {
  consolidatedBalance: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export default function PaymentsAndTransfersWelcomeBanner({
  consolidatedBalance,
  isRefreshing,
  onRefresh,
}: PaymentsAndTransfersWelcomeBannerProps) {
  return (
    <section className="pt-hero" aria-label="Account summary banner">
      <div className="pt-hero-left">
        <div className="pt-hero-title-row">
          <h1 className="pt-hero-title">Namaste, Rajesh S.</h1>
          <span className="pt-premier-badge">Premier Account</span>
        </div>
        <p className="pt-hero-sub">
          Manage linked bank accounts, schedule instant transfers, and clear utility bills with zero
          convenience fees.
        </p>
      </div>

      <div
        className="pt-consolidated-box"
        title="HDFC Bank (Primary) + Commerce Wallet. SBI & ICICI balances are PIN-protected."
      >
        <div className="pt-consolidated-text">
          <span className="pt-consolidated-label">Consolidated Balances</span>
          <span className="pt-consolidated-amount">₹{formatINR(consolidatedBalance)}</span>
        </div>
        <button
          type="button"
          className={`pt-refresh-btn ${isRefreshing ? 'pt-spin' : ''}`}
          onClick={onRefresh}
          aria-label="Refresh consolidated balance"
          title="Sync live balances"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
            <path d="M21 12a9 9 0 0 1-15.3 6.3L3 16" />
            <path d="M3 21v-5h5" />
            <path d="M3 12a9 9 0 0 1 15.3-6.3L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
        </button>
      </div>
    </section>
  );
}
