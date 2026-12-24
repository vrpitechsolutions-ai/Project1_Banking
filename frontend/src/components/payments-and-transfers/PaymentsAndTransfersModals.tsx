import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { AccountId, BankAccount, TransactionRecord } from './paymentsAndTransfersTypes';
import { formatINR } from './paymentsAndTransfersTypes';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [onClose]);

  return (
    <div className="pt-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pt-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="pt-modal-head">
          <div>
            <h3 className="pt-modal-title">{title}</h3>
            {subtitle && <p className="pt-modal-sub">{subtitle}</p>}
          </div>
          <button type="button" className="pt-modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface AddMoneyModalProps {
  accounts: BankAccount[];
  onClose: () => void;
  onConfirm: (sourceId: AccountId, amount: number) => void;
}

export function AddMoneyModal({ accounts, onClose, onConfirm }: AddMoneyModalProps) {
  const bankAccounts = accounts.filter((a) => !a.isWallet);
  const [sourceId, setSourceId] = useState<AccountId>('hdfc');
  const [amount, setAmount] = useState<number>(2000);
  const [error, setError] = useState('');

  const sourceAcc = bankAccounts.find((a) => a.id === sourceId) ?? bankAccounts[0];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (amount < 100) {
      setError('Minimum wallet load amount is ₹100.');
      return;
    }
    if (amount > sourceAcc.balance) {
      setError(`Insufficient balance in ${sourceAcc.shortName}.`);
      return;
    }
    onConfirm(sourceId, amount);
  };

  return (
    <ModalShell
      title="Add Money to Commerce Wallet"
      subtitle="Zero convenience fee • Instant UPI Self Load"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="pt-modal-form">
        <div className="pt-field-group">
          <label className="pt-field-label" htmlFor="pt-add-money-amt">
            Enter Amount (₹)
          </label>
          <div className="pt-amount-box">
            <span className="pt-rupee-sign">₹</span>
            <input
              id="pt-add-money-amt"
              type="text"
              inputMode="numeric"
              className="pt-amount-input"
              value={amount === 0 ? '' : String(amount)}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                setAmount(digits ? Number(digits) : 0);
                setError('');
              }}
            />
          </div>
          <div className="pt-presets">
            {[500, 1000, 2000, 5000].map((val) => (
              <button
                key={val}
                type="button"
                className={`pt-preset-btn ${amount === val ? 'active' : ''}`}
                onClick={() => {
                  setAmount(val);
                  setError('');
                }}
              >
                +₹{formatINR(val, false)}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-field-group">
          <label className="pt-field-label" htmlFor="pt-add-money-src">
            Debit From Bank Account
          </label>
          <select
            id="pt-add-money-src"
            className="pt-select"
            value={sourceId}
            onChange={(e) => {
              setSourceId(e.target.value as AccountId);
              setError('');
            }}
          >
            {bankAccounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} {acc.mask} (Avl: ₹{formatINR(acc.balance)})
              </option>
            ))}
          </select>
        </div>

        {error && <p className="pt-error-text">{error}</p>}

        <div className="pt-modal-actions">
          <button type="button" className="pt-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pt-btn-navy pt-modal-submit">
            Add ₹{formatINR(amount, false)}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface SendToBankModalProps {
  accounts: BankAccount[];
  walletBalance: number;
  onClose: () => void;
  onConfirm: (destId: AccountId, amount: number) => void;
}

export function SendToBankModal({
  accounts,
  walletBalance,
  onClose,
  onConfirm,
}: SendToBankModalProps) {
  const bankAccounts = accounts.filter((a) => !a.isWallet);
  const [destId, setDestId] = useState<AccountId>('hdfc');
  const [amount, setAmount] = useState<number>(1000);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (amount <= 0) {
      setError('Enter an amount greater than ₹0.');
      return;
    }
    if (amount > walletBalance) {
      setError(`Exceeds Commerce Wallet balance (₹${formatINR(walletBalance)}).`);
      return;
    }
    onConfirm(destId, amount);
  };

  return (
    <ModalShell
      title="Send Wallet Balance to Bank"
      subtitle={`Available in Commerce Wallet: ₹${formatINR(walletBalance)}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="pt-modal-form">
        <div className="pt-field-group">
          <label className="pt-field-label" htmlFor="pt-stb-dest">
            Transfer To Linked Bank
          </label>
          <select
            id="pt-stb-dest"
            className="pt-select"
            value={destId}
            onChange={(e) => setDestId(e.target.value as AccountId)}
          >
            {bankAccounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} {acc.mask} ({acc.ifsc})
              </option>
            ))}
          </select>
        </div>

        <div className="pt-field-group">
          <label className="pt-field-label" htmlFor="pt-stb-amt">
            Amount (₹)
          </label>
          <div className="pt-amount-box">
            <span className="pt-rupee-sign">₹</span>
            <input
              id="pt-stb-amt"
              type="text"
              inputMode="numeric"
              className="pt-amount-input"
              value={amount === 0 ? '' : String(amount)}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                setAmount(digits ? Number(digits) : 0);
                setError('');
              }}
            />
          </div>
          <div className="pt-presets">
            {[500, 1000, 2500, 5000].map((val) => (
              <button
                key={val}
                type="button"
                className={`pt-preset-btn ${amount === val ? 'active' : ''}`}
                onClick={() => {
                  setAmount(val);
                  setError('');
                }}
              >
                ₹{formatINR(val, false)}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="pt-error-text">{error}</p>}

        <div className="pt-modal-actions">
          <button type="button" className="pt-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pt-btn-navy pt-modal-submit">
            Transfer ₹{formatINR(amount, false)}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface PinVerifyModalProps {
  account: BankAccount;
  onClose: () => void;
  onVerified: (id: AccountId) => void;
}

export function PinVerifyModal({ account, onClose, onVerified }: PinVerifyModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pin.length < 4) {
      setError('Enter 4 digits to check balance (demo: any 4 digits).');
      return;
    }
    onVerified(account.id);
  };

  return (
    <ModalShell
      title={`Verify UPI PIN • ${account.shortName}`}
      subtitle={`Fetch encrypted live balance for ${account.name} ${account.mask}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="pt-modal-form">
        <div className="pt-field-group">
          <label htmlFor="pt-pin-verify-input" className="pt-field-label">
            Enter 4-Digit UPI PIN
          </label>
          <input
            id="pt-pin-verify-input"
            type="password"
            inputMode="numeric"
            autoFocus
            maxLength={4}
            className="pt-input pt-pin-modal-input"
            placeholder="• • • •"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
          />
          <p className="pt-pin-note">Demo mode: enter any 4 digits (e.g. 1234).</p>
        </div>

        {error && <p className="pt-error-text">{error}</p>}

        <div className="pt-modal-actions">
          <button type="button" className="pt-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pt-btn-navy pt-modal-submit">
            Check Balance
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface AutoTopupModalProps {
  enabled: boolean;
  threshold: number;
  onClose: () => void;
  onSave: (enabled: boolean, threshold: number) => void;
}

export function AutoTopupModal({ enabled, threshold, onClose, onSave }: AutoTopupModalProps) {
  const [nextEnabled, setNextEnabled] = useState(enabled);
  const [nextThreshold, setNextThreshold] = useState(threshold);

  return (
    <ModalShell
      title="Wallet Auto-Topup Settings"
      subtitle="Automatically reload Commerce Wallet from HDFC Bank •••• 4092"
      onClose={onClose}
    >
      <div className="pt-modal-form">
        <label className="pt-toggle-row">
          <span>
            <strong>Enable Auto-Topup</strong>
            <small>Trigger instant refill when balance drops below limit</small>
          </span>
          <input
            type="checkbox"
            checked={nextEnabled}
            onChange={(e) => setNextEnabled(e.target.checked)}
          />
        </label>

        {nextEnabled && (
          <div className="pt-field-group">
            <span className="pt-field-label">Reload Threshold</span>
            <div className="pt-presets">
              {[500, 1000, 2000, 5000].map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`pt-preset-btn ${nextThreshold === val ? 'active' : ''}`}
                  onClick={() => setNextThreshold(val)}
                >
                  ₹{formatINR(val, false)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-modal-actions">
          <button type="button" className="pt-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="pt-btn-navy pt-modal-submit"
            onClick={() => onSave(nextEnabled, nextThreshold)}
          >
            Save Preference
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

interface ReceiptModalProps {
  txn: TransactionRecord;
  onClose: () => void;
  onDownload: (txn: TransactionRecord) => void;
  onCopyText: (value: string, label: string) => void;
}

export function ReceiptModal({ txn, onClose, onDownload, onCopyText }: ReceiptModalProps) {
  return (
    <ModalShell
      title="Transaction Receipt"
      subtitle={`${txn.dateLabel} • ${txn.status}`}
      onClose={onClose}
    >
      <div className="pt-modal-form">
        <div className="pt-receipt-banner">
          <span className={`pt-receipt-type ${txn.type}`}>
            {txn.type === 'credit' ? 'CREDITED' : 'DEBITED'}
          </span>
          <div className="pt-total-amount">₹{formatINR(txn.amount)}</div>
          <span className="pt-total-sub">{txn.title}</span>
        </div>

        <div className="pt-summary-list">
          <div className="pt-summary-row">
            <span className="pt-summary-key">UTR / Reference</span>
            <button
              type="button"
              className="pt-copy-val pt-detail-mono"
              onClick={() => onCopyText(txn.utr, 'UTR')}
            >
              {txn.utr}
            </button>
          </div>
          <div className="pt-summary-row">
            <span className="pt-summary-key">Counterparty</span>
            <span className="pt-summary-val">{txn.counterparty}</span>
          </div>
          <div className="pt-summary-row">
            <span className="pt-summary-key">Account</span>
            <span className="pt-summary-val">{txn.accountLabel}</span>
          </div>
          <div className="pt-summary-row">
            <span className="pt-summary-key">Mode</span>
            <span className="pt-summary-val">{txn.modeLabel}</span>
          </div>
          <div className="pt-summary-row">
            <span className="pt-summary-key">Note</span>
            <span className="pt-summary-val">{txn.note}</span>
          </div>
        </div>

        <div className="pt-modal-actions">
          <button type="button" className="pt-btn-cancel" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="pt-btn-navy pt-modal-submit"
            onClick={() => onDownload(txn)}
          >
            Download Receipt
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
