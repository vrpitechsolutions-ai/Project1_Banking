import { useEffect, useRef, useState } from 'react';
import type {
  AccountId,
  BankAccount,
  BankRail,
  Beneficiary,
  TransferMode,
} from './paymentsAndTransfersTypes';
import {
  AMOUNT_PRESETS,
  formatINR,
  getDropdownLabel,
  isValidIfsc,
  isValidUpiOrMobile,
} from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersFormCardProps {
  mode: TransferMode;
  onModeChange: (mode: TransferMode) => void;
  bankRail: BankRail;
  onBankRailChange: (rail: BankRail) => void;
  beneficiaries: Beneficiary[];
  selectedBeneficiaryId: string;
  onSelectBeneficiary: (ben: Beneficiary) => void;
  payeeInput: string;
  onPayeeInputChange: (val: string) => void;
  beneficiaryName: string;
  onBeneficiaryNameChange: (val: string) => void;
  bankAccountNumber: string;
  onBankAccountNumberChange: (val: string) => void;
  ifscCode: string;
  onIfscCodeChange: (val: string) => void;
  verifiedName: string;
  amount: number;
  onAmountChange: (val: number) => void;
  remarks: string;
  onRemarksChange: (val: string) => void;
  accounts: BankAccount[];
  hiddenMap: Record<AccountId, boolean>;
  selectedAccountId: AccountId;
  onAccountChange: (id: AccountId) => void;
  onProceed: () => void;
}

export default function PaymentsAndTransfersFormCard({
  mode,
  onModeChange,
  bankRail,
  onBankRailChange,
  beneficiaries,
  selectedBeneficiaryId,
  onSelectBeneficiary,
  payeeInput,
  onPayeeInputChange,
  beneficiaryName,
  onBeneficiaryNameChange,
  bankAccountNumber,
  onBankAccountNumberChange,
  ifscCode,
  onIfscCodeChange,
  verifiedName,
  amount,
  onAmountChange,
  remarks,
  onRemarksChange,
  accounts,
  hiddenMap,
  selectedAccountId,
  onAccountChange,
  onProceed,
}: PaymentsAndTransfersFormCardProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const closeOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const closeEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeEsc);
    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeEsc);
    };
  }, []);

  const sourceAccount = accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];
  const isSourceHidden = hiddenMap[sourceAccount.id];

  const isUpiValid = isValidUpiOrMobile(payeeInput);
  const isBankValid =
    beneficiaryName.trim().length >= 2 &&
    bankAccountNumber.length >= 9 &&
    bankAccountNumber.length <= 18 &&
    isValidIfsc(ifscCode);

  const isPayeeValid = mode === 'upi' ? isUpiValid : isBankValid;
  const withinDailyLimit = amount <= sourceAccount.dailyLimit;
  const hasSufficientFunds = amount > 0 && amount <= sourceAccount.balance && withinDailyLimit;
  const canProceed = isPayeeValid && hasSufficientFunds;

  return (
    <section className="pt-panel" aria-label="Transfer money form">
      <div className="pt-transfer-head">
        <div>
          <h2 className="pt-panel-title">Transfer Money</h2>
          <p className="pt-panel-sub">
            Instant free transfers via UPI 2.0 or IMPS / NEFT directly to any bank in India.
          </p>
        </div>
        <span className="pt-zero-pill">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
          Zero Charges
        </span>
      </div>

      <div className="pt-panel-divider" />

      <div className="pt-mode-tabs" role="tablist" aria-label="Transfer method">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'upi'}
          className={`pt-mode-tab ${mode === 'upi' ? 'active' : ''}`}
          onClick={() => onModeChange('upi')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect width="6" height="6" x="3" y="3" rx="1" />
            <rect width="6" height="6" x="15" y="3" rx="1" />
            <rect width="6" height="6" x="3" y="15" rx="1" />
            <path d="M15 15h3v3h-3zM21 15v6h-3" />
          </svg>
          <span>UPI ID / Phone</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'bank'}
          className={`pt-mode-tab ${mode === 'bank' ? 'active' : ''}`}
          onClick={() => onModeChange('bank')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" x2="21" y1="22" y2="22" />
            <line x1="6" x2="6" y1="18" y2="11" />
            <line x1="10" x2="10" y1="18" y2="11" />
            <line x1="14" x2="14" y1="18" y2="11" />
            <line x1="18" x2="18" y1="18" y2="11" />
            <polygon points="12 2 20 7 4 7" />
          </svg>
          <span>Bank Account &amp; IFSC</span>
        </button>
      </div>

      <div className="pt-field-group">
        <span className="pt-field-label">Recent Beneficiaries</span>
        <div className="pt-beneficiaries">
          {beneficiaries.map((ben) => {
            const isSelected = ben.id === selectedBeneficiaryId;
            return (
              <button
                key={ben.id}
                type="button"
                className={`pt-ben-pill ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectBeneficiary(ben)}
              >
                <span className="pt-ben-avatar">{ben.initials}</span>
                <span>{ben.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'upi' ? (
        <div className="pt-field-group">
          <label htmlFor="pt-payee-upi-input" className="pt-field-label">
            Enter Payee UPI ID or Mobile Number
          </label>
          <div className="pt-input-wrap">
            <span className="pt-input-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input
              id="pt-payee-upi-input"
              type="text"
              className="pt-input with-left-icon with-right-icon"
              value={payeeInput}
              onChange={(e) => onPayeeInputChange(e.target.value)}
              placeholder="name@upi or 10-digit mobile"
            />
            {isUpiValid && (
              <span className="pt-input-check" aria-label="Verified">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
            )}
          </div>
          {isUpiValid && verifiedName ? (
            <p className="pt-verified-text">Verified Payee Name: {verifiedName}</p>
          ) : payeeInput.trim().length > 0 ? (
            <p className="pt-error-text">
              Enter a valid UPI ID (e.g. amit@upi) or 10-digit Indian mobile number.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="pt-bank-fields">
          <div className="pt-field-group">
            <label htmlFor="pt-ben-name-input" className="pt-field-label">
              Beneficiary Account Holder Name
            </label>
            <input
              id="pt-ben-name-input"
              type="text"
              className="pt-input"
              value={beneficiaryName}
              onChange={(e) => onBeneficiaryNameChange(e.target.value)}
              placeholder="Full name as per bank passbook"
            />
          </div>

          <div className="pt-two-col">
            <div className="pt-field-group">
              <label htmlFor="pt-bank-acc-input" className="pt-field-label">
                Account Number
              </label>
              <input
                id="pt-bank-acc-input"
                type="text"
                inputMode="numeric"
                maxLength={18}
                className="pt-input"
                value={bankAccountNumber}
                onChange={(e) => onBankAccountNumberChange(e.target.value.replace(/\D/g, ''))}
                placeholder="9 to 18 digits"
              />
            </div>

            <div className="pt-field-group">
              <label htmlFor="pt-ifsc-input" className="pt-field-label">
                IFSC Code
              </label>
              <input
                id="pt-ifsc-input"
                type="text"
                className="pt-input"
                value={ifscCode}
                onChange={(e) => onIfscCodeChange(e.target.value.toUpperCase())}
                placeholder="HDFC0000240"
                maxLength={11}
              />
            </div>
          </div>

          <div className="pt-rail-row">
            <span className="pt-field-label" style={{ marginBottom: 0 }}>
              Transfer Rail:
            </span>
            <div className="pt-rail-pills">
              {(['IMPS', 'NEFT'] as BankRail[]).map((rail) => (
                <button
                  key={rail}
                  type="button"
                  className={`pt-preset-btn ${bankRail === rail ? 'active' : ''}`}
                  onClick={() => onBankRailChange(rail)}
                >
                  {rail === 'IMPS' ? 'IMPS (Instant 24×7)' : 'NEFT (Free)'}
                </button>
              ))}
            </div>
          </div>

          {!isBankValid && (bankAccountNumber.length > 0 || ifscCode.length > 0) && (
            <p className="pt-error-text" style={{ marginBottom: 12 }}>
              Provide beneficiary name, 9–18 digit account number, and valid IFSC (e.g. HDFC0000240).
            </p>
          )}
        </div>
      )}

      <div className="pt-field-group">
        <div className="pt-field-label-row">
          <label htmlFor="pt-transfer-amount-input" className="pt-field-label">
            Amount in INR (₹)
          </label>
          <span className="pt-available-hint">
            Available in {sourceAccount.shortName}:{' '}
            <strong>{isSourceHidden ? 'PIN Protected' : `₹${formatINR(sourceAccount.balance)}`}</strong>
          </span>
        </div>

        <div className="pt-amount-box">
          <span className="pt-rupee-sign">₹</span>
          <input
            id="pt-transfer-amount-input"
            type="text"
            inputMode="numeric"
            className="pt-amount-input"
            value={amount === 0 ? '' : String(amount)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              onAmountChange(digits ? Number(digits) : 0);
            }}
            placeholder="0"
          />
        </div>

        <div className="pt-presets">
          {AMOUNT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`pt-preset-btn ${amount === preset ? 'active' : ''}`}
              onClick={() => onAmountChange(preset)}
            >
              ₹{formatINR(preset, false)}
            </button>
          ))}
        </div>

        {hasSufficientFunds ? (
          <p className="pt-verified-text pt-funds-ok">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>Sufficient funds verified in selected source account.</span>
          </p>
        ) : (
          <p className="pt-error-text">
            {amount <= 0
              ? 'Please enter an amount greater than ₹0.'
              : !withinDailyLimit
              ? `Amount exceeds ${sourceAccount.shortName} daily transfer limit (₹${formatINR(
                  sourceAccount.dailyLimit,
                  false
                )}).`
              : `Insufficient balance in ${sourceAccount.shortName}. Available: ₹${formatINR(
                  sourceAccount.balance
                )}`}
          </p>
        )}
      </div>

      <div className="pt-field-group">
        <label htmlFor="pt-remarks-input" className="pt-field-label">
          Remarks / Purpose
        </label>
        <input
          id="pt-remarks-input"
          type="text"
          maxLength={60}
          className="pt-input"
          value={remarks}
          onChange={(e) => onRemarksChange(e.target.value)}
          placeholder="Add a short note"
        />
      </div>

      {/* Custom Live-Balance Banking Dropdown */}
      <div className="pt-field-group" ref={dropdownRef}>
        <label id="pt-debit-dropdown-label" className="pt-field-label">
          Debit From Account
        </label>
        <div className="pt-select-wrap">
          <button
            type="button"
            className={`pt-custom-select-btn ${dropdownOpen ? 'open' : ''}`}
            aria-labelledby="pt-debit-dropdown-label"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <span className="pt-custom-select-text">
              {getDropdownLabel(sourceAccount, isSourceHidden)}
            </span>
            <span className={`pt-select-chevron ${dropdownOpen ? 'flipped' : ''}`} aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </button>

          {dropdownOpen && (
            <ul className="pt-custom-listbox" role="listbox" aria-label="Select debit account">
              {accounts.map((acc) => {
                const isSelected = acc.id === selectedAccountId;
                const accHidden = hiddenMap[acc.id];
                return (
                  <li key={acc.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      className={`pt-custom-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        onAccountChange(acc.id);
                        setDropdownOpen(false);
                      }}
                    >
                      <span className={`pt-option-badge pt-logo-${acc.logoStyle}`}>
                        {acc.isWallet ? 'W' : acc.shortName.slice(0, 4)}
                      </span>
                      <span className="pt-option-info">
                        <strong>
                          {acc.name} {!acc.isWallet ? acc.mask : ''}
                        </strong>
                        <small>
                          {accHidden ? 'PIN Protected balance' : `Balance: ₹${formatINR(acc.balance)}`}
                        </small>
                      </span>
                      {isSelected && <span className="pt-opt-check">✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <button
        type="button"
        className="pt-proceed-btn"
        onClick={onProceed}
        disabled={!canProceed}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
        <span>Proceed to Pay ₹{formatINR(amount, false)}</span>
      </button>
    </section>
  );
}
