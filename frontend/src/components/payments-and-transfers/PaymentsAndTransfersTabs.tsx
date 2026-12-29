import { useState } from 'react';
import type {
  AccountId,
  BankAccount,
  BillItem,
  MainViewKey,
  TransactionRecord,
} from './paymentsAndTransfersTypes';
import { formatINR } from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersDashboardViewProps {
  accounts: BankAccount[];
  bills: BillItem[];
  transactions: TransactionRecord[];
  onNavigate: (view: MainViewKey) => void;
  onOpenAddMoney: () => void;
  onViewReceipt: (txn: TransactionRecord) => void;
}

export function PaymentsAndTransfersDashboardView({
  accounts,
  bills,
  transactions,
  onNavigate,
  onOpenAddMoney,
  onViewReceipt,
}: PaymentsAndTransfersDashboardViewProps) {
  const totalAllFunds = accounts.reduce((sum, a) => sum + a.balance, 0);
  const pendingBills = bills.filter((b) => !b.paid);
  const pendingTotal = pendingBills.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="pt-subview-stack">
      <div className="pt-stats-grid">
        <div className="pt-stat-card">
          <span className="pt-stat-label">Total Liquidity (All 4 Accounts)</span>
          <strong className="pt-stat-val">₹{formatINR(totalAllFunds)}</strong>
          <small className="pt-detail-green">3 Banks + Commerce Wallet active</small>
        </div>
        <div className="pt-stat-card">
          <span className="pt-stat-label">Upcoming Utility Bills</span>
          <strong className="pt-stat-val">₹{formatINR(pendingTotal)}</strong>
          <small>{pendingBills.length} bills pending this cycle</small>
        </div>
        <div className="pt-stat-card">
          <span className="pt-stat-label">Zero-Fee Transfers</span>
          <strong className="pt-stat-val">{transactions.length}</strong>
          <small>UPI 2.0 • IMPS • NEFT ready</small>
        </div>
      </div>

      <div className="pt-panel">
        <div className="pt-section-header">
          <h2 className="pt-panel-title">Quick Banking Actions</h2>
        </div>
        <div className="pt-quick-actions-row">
          <button type="button" className="pt-btn-navy pt-qa-btn" onClick={() => onNavigate('transfers')}>
            Send Money (UPI / Bank)
          </button>
          <button type="button" className="pt-btn-outline pt-qa-btn" onClick={onOpenAddMoney}>
            + Load Commerce Wallet
          </button>
          <button type="button" className="pt-btn-outline pt-qa-btn" onClick={() => onNavigate('bills')}>
            Pay Pending Bills ({pendingBills.length})
          </button>
          <button type="button" className="pt-btn-outline pt-qa-btn" onClick={() => onNavigate('balances')}>
            Verify Bank Balances
          </button>
        </div>
      </div>

      <div className="pt-panel">
        <div className="pt-section-header">
          <h2 className="pt-panel-title">Recent Activity</h2>
          <button type="button" className="pt-link-btn" onClick={() => onNavigate('history')}>
            View All History →
          </button>
        </div>
        <div className="pt-txn-list">
          {transactions.slice(0, 4).map((txn) => (
            <button
              key={txn.id}
              type="button"
              className="pt-txn-row"
              onClick={() => onViewReceipt(txn)}
            >
              <div>
                <p className="pt-txn-title">{txn.title}</p>
                <span className="pt-txn-meta">
                  {txn.accountLabel} • {txn.dateLabel}
                </span>
              </div>
              <div className={`pt-txn-amt ${txn.type}`}>
                {txn.type === 'credit' ? '+' : '-'}₹{formatINR(txn.amount)}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface PaymentsAndTransfersBillsViewProps {
  bills: BillItem[];
  accounts: BankAccount[];
  onPayBill: (billId: string, sourceId: AccountId) => void;
}

export function PaymentsAndTransfersBillsView({
  bills,
  accounts,
  onPayBill,
}: PaymentsAndTransfersBillsViewProps) {
  const [selectedSource, setSelectedSource] = useState<AccountId>('wallet');

  return (
    <section className="pt-panel" aria-label="Bills and recharges">
      <div className="pt-bills-top">
        <div>
          <h2 className="pt-panel-title">Bills &amp; Recharges</h2>
          <p className="pt-panel-sub">
            Clear utility bills and FASTag recharges via Bharat BillPay with zero convenience fee.
          </p>
        </div>
        <div className="pt-bill-source">
          <label htmlFor="pt-bill-source-select" className="pt-field-label" style={{ marginBottom: 4 }}>
            Pay Using
          </label>
          <select
            id="pt-bill-source-select"
            className="pt-select"
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value as AccountId)}
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.shortName} (₹{formatINR(acc.balance, false)})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pt-bills-grid">
        {bills.map((bill) => (
          <article key={bill.id} className={`pt-bill-card ${bill.paid ? 'paid' : ''}`}>
            <div className="pt-card-top">
              <span className={`pt-card-badge ${bill.paid ? 'pt-badge-blue' : 'pt-badge-amber'}`}>
                {bill.category.toUpperCase()}
              </span>
              <span className={`pt-bill-status ${bill.paid ? 'paid' : ''}`}>
                {bill.paid ? 'Paid' : bill.dueLabel}
              </span>
            </div>
            <h3 className="pt-bank-name" style={{ marginTop: 10 }}>
              {bill.provider}
            </h3>
            <p className="pt-bank-mask">Consumer ID: {bill.consumerNo}</p>
            <div className="pt-bill-bottom">
              <span className="pt-balance-amount">₹{formatINR(bill.amount)}</span>
              {bill.paid ? (
                <span className="pt-detail-green" style={{ fontSize: 12 }}>
                  ✓ Settled
                </span>
              ) : (
                <button
                  type="button"
                  className="pt-btn-navy pt-bill-pay-btn"
                  onClick={() => onPayBill(bill.id, selectedSource)}
                >
                  Pay Now
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

interface PaymentsAndTransfersHistoryViewProps {
  transactions: TransactionRecord[];
  accounts: BankAccount[];
  onViewReceipt: (txn: TransactionRecord) => void;
  onDownloadReceipt: (txn: TransactionRecord) => void;
}

export function PaymentsAndTransfersHistoryView({
  transactions,
  accounts,
  onViewReceipt,
  onDownloadReceipt,
}: PaymentsAndTransfersHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [accountFilter, setAccountFilter] = useState<'all' | AccountId>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'debit' | 'credit'>('all');

  const filtered = transactions.filter((txn) => {
    const matchesQuery =
      !query.trim() ||
      txn.title.toLowerCase().includes(query.toLowerCase()) ||
      txn.counterparty.toLowerCase().includes(query.toLowerCase()) ||
      txn.utr.includes(query.trim());
    const matchesAccount = accountFilter === 'all' || txn.accountId === accountFilter;
    const matchesType = typeFilter === 'all' || txn.type === typeFilter;
    return matchesQuery && matchesAccount && matchesType;
  });

  return (
    <section className="pt-panel" aria-label="Transaction history">
      <div className="pt-section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h2 className="pt-panel-title">Transaction History &amp; Statements</h2>
          <p className="pt-panel-sub">Showing {filtered.length} recorded transactions</p>
        </div>
      </div>

      <div className="pt-history-filters">
        <input
          type="text"
          className="pt-input"
          placeholder="Search name, UPI ID or UTR..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="pt-select"
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value as 'all' | AccountId)}
        >
          <option value="all">All Accounts</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>
        <select
          className="pt-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | 'debit' | 'credit')}
        >
          <option value="all">Debit &amp; Credit</option>
          <option value="debit">Debits Only</option>
          <option value="credit">Credits Only</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="pt-empty-search" style={{ padding: '26px 0' }}>
          No transactions match your current filter.
        </p>
      ) : (
        <div className="pt-txn-list">
          {filtered.map((txn) => (
            <div key={txn.id} className="pt-txn-row static">
              <div className="pt-txn-left">
                <p className="pt-txn-title">{txn.title}</p>
                <span className="pt-txn-meta">
                  {txn.accountLabel} • {txn.modeLabel} • UTR: {txn.utr} • {txn.dateLabel}
                </span>
              </div>
              <div className="pt-txn-right">
                <span className={`pt-txn-amt ${txn.type}`}>
                  {txn.type === 'credit' ? '+' : '-'}₹{formatINR(txn.amount)}
                </span>
                <div className="pt-txn-btn-row">
                  <button
                    type="button"
                    className="pt-link-btn"
                    onClick={() => onViewReceipt(txn)}
                  >
                    Receipt
                  </button>
                  <button
                    type="button"
                    className="pt-link-btn"
                    onClick={() => onDownloadReceipt(txn)}
                  >
                    Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
