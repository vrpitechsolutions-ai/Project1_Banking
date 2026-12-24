import type { KeyboardEvent } from 'react';
import type { AccountId, BankAccount } from './paymentsAndTransfersTypes';
import { formatINR } from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersBankCardsProps {
  accounts: BankAccount[];
  hiddenMap: Record<AccountId, boolean>;
  selectedAccountId: AccountId;
  autoTopupEnabled: boolean;
  autoTopupThreshold: number;
  refreshingAccountId: AccountId | 'all' | null;
  onSelectAccount: (id: AccountId) => void;
  onToggleVisibility: (id: AccountId) => void;
  onFetchLiveBalance: (id: AccountId) => void;
  onAddMoneyClick: () => void;
  onSendToBankClick: () => void;
  onOpenAutoTopup: () => void;
  onCopyText: (value: string, label: string) => void;
}

export default function PaymentsAndTransfersBankCards({
  accounts,
  hiddenMap,
  selectedAccountId,
  autoTopupEnabled,
  autoTopupThreshold,
  refreshingAccountId,
  onSelectAccount,
  onToggleVisibility,
  onFetchLiveBalance,
  onAddMoneyClick,
  onSendToBankClick,
  onOpenAutoTopup,
  onCopyText,
}: PaymentsAndTransfersBankCardsProps) {
  const handleCardKeyDown = (e: KeyboardEvent<HTMLElement>, id: AccountId) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectAccount(id);
    }
  };

  return (
    <section className="pt-section" aria-label="Quick balance overview and bank cards">
      <div className="pt-section-header">
        <h2 className="pt-section-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0B2D70" strokeWidth="2">
            <line x1="3" x2="21" y1="22" y2="22" />
            <line x1="6" x2="6" y1="18" y2="11" />
            <line x1="10" x2="10" y1="18" y2="11" />
            <line x1="14" x2="14" y1="18" y2="11" />
            <line x1="18" x2="18" y1="18" y2="11" />
            <polygon points="12 2 20 7 4 7" />
          </svg>
          <span>Quick Balance Overview &amp; Bank Cards</span>
        </h2>

        <span className="pt-link-status">
          <span className="pt-status-dot" />
          UPI Core Link Active
        </span>
      </div>

      <div className="pt-cards-grid">
        {accounts.map((acc) => {
          const isHidden = hiddenMap[acc.id];
          const isSelected = selectedAccountId === acc.id;
          const isSyncing = refreshingAccountId === acc.id || refreshingAccountId === 'all';

          const cardClass = [
            'pt-bank-card',
            acc.isWallet ? 'wallet' : '',
            isSelected ? 'active' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <article
              key={acc.id}
              className={cardClass}
              tabIndex={0}
              aria-current={isSelected ? 'true' : undefined}
              aria-label={`${acc.name} ${acc.mask}${isSelected ? ' — selected debit account' : ''}. Click to select for transfers.`}
              title="Click card to use as debit account"
              onClick={() => onSelectAccount(acc.id)}
              onKeyDown={(e) => handleCardKeyDown(e, acc.id)}
            >
              <div className="pt-card-top">
                <div className="pt-card-badges-wrap">
                  <span className={`pt-card-badge pt-badge-${acc.badgeTone}`}>{acc.badge}</span>
                  {isSelected && (
                    <span className="pt-card-selected-chip" aria-hidden="true">
                      ✓ Selected
                    </span>
                  )}
                </div>
                <div className={`pt-bank-logo pt-logo-${acc.logoStyle}`}>
                  {acc.isWallet ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                      <path d="M15 11h6v4h-6a2 2 0 0 1 0-4Z" />
                      <circle cx="16.5" cy="13" r="0.7" fill="currentColor" />
                    </svg>
                  ) : (
                    acc.logoText
                  )}
                </div>
              </div>

              <h3 className={`pt-bank-name ${acc.isWallet ? 'wallet-title' : ''}`}>{acc.name}</h3>
              <p className="pt-bank-mask">{acc.mask}</p>

              <div className="pt-card-divider" />

              <span className="pt-balance-meta-label">{acc.balanceLabel}</span>
              <div className="pt-balance-row">
                {isHidden ? (
                  <span className="pt-balance-masked">••••••••••</span>
                ) : (
                  <span className="pt-balance-amount">₹{formatINR(acc.balance)}</span>
                )}

                {!acc.isWallet && (!isHidden || acc.isPrimary) && (
                  <button
                    type="button"
                    className="pt-hide-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility(acc.id);
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>{isHidden ? 'Show' : 'Hide'}</span>
                  </button>
                )}

                {!acc.isPrimary && !acc.isWallet && isHidden && (
                  <span className="pt-pin-tag">PIN Protected</span>
                )}

                {acc.isWallet && <span className="pt-instant-badge">Instant</span>}
              </div>

              <div className="pt-card-details">
                {acc.metaRows.map((row) => {
                  const displayValue = row.isAutoTopup
                    ? autoTopupEnabled
                      ? `Enabled @ ₹${formatINR(autoTopupThreshold, false)}`
                      : 'Paused'
                    : row.value;

                  return (
                    <div key={row.label} className="pt-detail-row">
                      <span className="pt-detail-label">{row.label}</span>
                      {row.copyValue ? (
                        <button
                          type="button"
                          className={`pt-detail-val pt-copy-val ${
                            row.mono ? 'pt-detail-mono' : ''
                          }`}
                          title="Click to copy"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCopyText(row.copyValue!, row.label.replace(':', ''));
                          }}
                        >
                          {displayValue}
                        </button>
                      ) : row.isAutoTopup ? (
                        <button
                          type="button"
                          className={`pt-detail-val pt-copy-val ${
                            autoTopupEnabled ? 'pt-detail-green' : 'pt-detail-muted'
                          }`}
                          title="Configure Auto-Topup"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAutoTopup();
                          }}
                        >
                          {displayValue}
                        </button>
                      ) : (
                        <span
                          className={`pt-detail-val ${row.mono ? 'pt-detail-mono' : ''} ${
                            row.green ? 'pt-detail-green' : ''
                          }`}
                        >
                          {displayValue}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {acc.isWallet ? (
                <div className="pt-wallet-actions">
                  <button
                    type="button"
                    className="pt-btn-navy"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddMoneyClick();
                    }}
                  >
                    + Add Money
                  </button>
                  <button
                    type="button"
                    className="pt-btn-outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSendToBankClick();
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M7 17 17 7" />
                      <path d="M7 7h10v10" />
                    </svg>
                    <span>Send to Bank</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`pt-card-action-btn ${isSyncing ? 'pt-spin' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (acc.isPrimary || !isHidden) {
                      onFetchLiveBalance(acc.id);
                    } else {
                      onToggleVisibility(acc.id);
                    }
                  }}
                >
                  {acc.isPrimary || !isHidden ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M21 12a9 9 0 0 1-15.3 6.3L3 16" />
                      <path d="M3 21v-5h5" />
                      <path d="M3 12a9 9 0 0 1 15.3-6.3L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  )}
                  <span>
                    {acc.isPrimary || !isHidden
                      ? isSyncing
                        ? 'Fetching...'
                        : 'Fetch Live Balance'
                      : 'Check Balance'}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
