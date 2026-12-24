import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, FocusEvent, KeyboardEvent } from 'react';
import type {
  BankAccount,
  BankRail,
  TransactionRecord,
  TransferMode,
} from './paymentsAndTransfersTypes';
import { formatINR } from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersAuthCardProps {
  mode: TransferMode;
  bankRail: BankRail;
  amount: number;
  payeeName: string;
  payeeDetail: string;
  debitAccount: BankAccount;
  remarks: string;
  pinDigits: string[];
  onPinChange: (index: number, value: string) => void;
  onPinPaste: (digits: string[]) => void;
  onCancel: () => void;
  onAuthorize: () => void;
  isProcessing: boolean;
  lastReceipt: TransactionRecord | null;
  pinError: string;
  focusPinSignal: number;
  onDownloadReceipt: (txn: TransactionRecord) => void;
  onCopyText: (value: string, label: string) => void;
  onMakeAnother: () => void;
}

const REVEAL_DURATION_MS = 200;

export default function PaymentsAndTransfersAuthCard({
  mode,
  bankRail,
  amount,
  payeeName,
  payeeDetail,
  debitAccount,
  remarks,
  pinDigits,
  onPinChange,
  onPinPaste,
  onCancel,
  onAuthorize,
  isProcessing,
  lastReceipt,
  pinError,
  focusPinSignal,
  onDownloadReceipt,
  onCopyText,
  onMakeAnother,
}: PaymentsAndTransfersAuthCardProps) {
  const [revealedMap, setRevealedMap] = useState<Record<number, boolean>>({});
  const [showAllPin, setShowAllPin] = useState(false);

  const panelRef = useRef<HTMLElement | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const timersRef = useRef<Record<number, number>>({});

  const pinLength = pinDigits.length;
  const isPinComplete = pinDigits.every((d) => /^\d$/.test(d));
  const hasAnyDigit = pinDigits.some((d) => d.length > 0);

  const clearBoxTimer = (idx: number) => {
    const timerId = timersRef.current[idx];
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      delete timersRef.current[idx];
    }
  };

  const clearAllTimers = () => {
    Object.values(timersRef.current).forEach((timerId) => {
      window.clearTimeout(timerId);
    });
    timersRef.current = {};
  };

  const hideAllRevealed = () => {
    clearAllTimers();
    setRevealedMap({});
    setShowAllPin(false);
  };

  const revealDigitBriefly = (idx: number) => {
    clearBoxTimer(idx);
    setRevealedMap((prev) => ({ ...prev, [idx]: true }));
    timersRef.current[idx] = window.setTimeout(() => {
      setRevealedMap((prev) => {
        if (!prev[idx]) return prev;
        const next = { ...prev };
        delete next[idx];
        return next;
      });
      delete timersRef.current[idx];
    }, REVEAL_DURATION_MS);
  };

  const applyPastedDigits = (rawText: string) => {
    const digitsOnly = rawText.replace(/\D/g, '').slice(0, pinLength);
    if (!digitsOnly) return;

    const nextDigits = Array.from({ length: pinLength }, (_, i) => digitsOnly[i] ?? '');
    onPinPaste(nextDigits);

    clearAllTimers();
    const nextReveal: Record<number, boolean> = {};
    for (let i = 0; i < digitsOnly.length; i += 1) {
      nextReveal[i] = true;
      timersRef.current[i] = window.setTimeout(() => {
        setRevealedMap((prev) => {
          if (!prev[i]) return prev;
          const next = { ...prev };
          delete next[i];
          return next;
        });
        delete timersRef.current[i];
      }, REVEAL_DURATION_MS);
    }
    setRevealedMap(nextReveal);

    const focusIdx = Math.min(digitsOnly.length, pinLength - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  // Cleanup pending mask timers on unmount
  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
      timersRef.current = {};
    };
  }, []);

  // Briefly highlight card and focus the first empty PIN box when "Proceed to Pay" is clicked
  useEffect(() => {
    if (focusPinSignal <= 0) return;

    const panel = panelRef.current;
    panel?.classList.add('highlight');
    const highlightTimer = window.setTimeout(() => {
      panel?.classList.remove('highlight');
    }, 900);

    const firstEmpty = pinDigits.findIndex((d) => !d);
    const targetIdx = firstEmpty === -1 ? pinLength - 1 : firstEmpty;
    const focusTimer = window.setTimeout(() => {
      inputRefs.current[targetIdx]?.focus();
    }, 30);

    return () => {
      window.clearTimeout(highlightTimer);
      window.clearTimeout(focusTimer);
      panel?.classList.remove('highlight');
    };
    // Focus only when focusPinSignal increments, not on every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPinSignal]);

  const handleDigitChange = (idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const inputType =
      'inputType' in e.nativeEvent ? (e.nativeEvent as InputEvent).inputType : '';
    const onlyDigits = raw.replace(/\D/g, '');

    // Deletion / clear
    if (raw === '' || inputType.startsWith('delete')) {
      clearBoxTimer(idx);
      setRevealedMap((prev) => {
        if (!prev[idx]) return prev;
        const next = { ...prev };
        delete next[idx];
        return next;
      });
      onPinChange(idx, '');
      return;
    }

    // Ignore non-numeric keys (keeps existing masked or revealed digit intact)
    if (onlyDigits.length === 0) return;

    // Multi-digit paste / autofill (common on mobile OTP keyboards)
    if (onlyDigits.length >= 3 || inputType === 'insertFromPaste') {
      applyPastedDigits(onlyDigits);
      return;
    }

    let nextDigit = '';
    if (onlyDigits.length === 2) {
      // Overwriting an already-revealed digit in place
      nextDigit =
        e.currentTarget.selectionStart === 1 ? onlyDigits[0] : onlyDigits[onlyDigits.length - 1];
    } else {
      const hasNonDigitOutsideMask = raw.replace(/[\d•]/g, '').length > 0;
      if (hasNonDigitOutsideMask && onlyDigits === pinDigits[idx]) return;
      nextDigit = onlyDigits;
    }

    onPinChange(idx, nextDigit);
    if (!showAllPin) {
      revealDigitBriefly(idx);
    }

    if (idx < pinLength - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (pinDigits[idx]) {
        clearBoxTimer(idx);
        setRevealedMap((prev) => {
          if (!prev[idx]) return prev;
          const next = { ...prev };
          delete next[idx];
          return next;
        });
        onPinChange(idx, '');
      } else if (idx > 0) {
        const prevIdx = idx - 1;
        clearBoxTimer(prevIdx);
        setRevealedMap((prev) => {
          if (!prev[prevIdx]) return prev;
          const next = { ...prev };
          delete next[prevIdx];
          return next;
        });
        onPinChange(prevIdx, '');
        inputRefs.current[prevIdx]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
      return;
    }

    if (e.key === 'ArrowRight' && idx < pinLength - 1) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
      return;
    }

    if (e.key === 'Enter' && isPinComplete && !isProcessing) {
      e.preventDefault();
      hideAllRevealed();
      onAuthorize();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    applyPastedDigits(e.clipboardData.getData('text'));
  };

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    window.requestAnimationFrame(() => {
      const len = input.value.length;
      input.setSelectionRange(len, len);
    });
  };

  const handleCancelClick = () => {
    hideAllRevealed();
    onCancel();
  };

  const handleAuthorizeClick = () => {
    hideAllRevealed();
    onAuthorize();
  };

  const handleMakeAnotherClick = () => {
    hideAllRevealed();
    onMakeAnother();
  };

  const paymentModeLabel = debitAccount.isWallet
    ? 'Bharat PPI Wallet Instant'
    : mode === 'upi'
    ? 'UPI 2.0 Instant IMPS'
    : bankRail === 'IMPS'
    ? 'IMPS Instant Bank Transfer'
    : 'NEFT Bank Transfer';

  const debitingLabel = debitAccount.isWallet
    ? 'Commerce Wallet'
    : `${debitAccount.name} ${debitAccount.mask}`;

  return (
    <aside className="pt-panel pt-auth-panel" ref={panelRef} aria-label="Payment authorization">
      <div className="pt-auth-head">
        <h2 className="pt-auth-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0B2D70" strokeWidth="2.1">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span>Payment Authorization</span>
        </h2>

        <span className={`pt-ready-badge ${isProcessing ? 'processing' : ''}`}>
          {lastReceipt ? 'Payment Verified' : isProcessing ? 'Authorizing...' : 'Ready to Debit'}
        </span>
      </div>

      <div className="pt-total-box">
        <span className="pt-total-label">Total Payable</span>
        <div className="pt-total-amount">₹{formatINR(amount)}</div>
        <span className="pt-total-sub">Zero Convenience Charges Included</span>
      </div>

      <div className="pt-summary-list">
        <div className="pt-summary-row">
          <span className="pt-summary-key">Payee Name</span>
          <span className="pt-summary-val">{payeeName || '—'}</span>
        </div>
        <div className="pt-summary-row">
          <span className="pt-summary-key">Payee UPI / Account</span>
          <span className="pt-summary-val pt-summary-mono">{payeeDetail || '—'}</span>
        </div>
        <div className="pt-summary-row">
          <span className="pt-summary-key">Debiting From</span>
          <span className="pt-summary-val pt-debit-inline">
            <span className="pt-status-dot" />
            {debitingLabel}
          </span>
        </div>
        <div className="pt-summary-row">
          <span className="pt-summary-key">Purpose / Note</span>
          <span className="pt-summary-val pt-summary-italic">{remarks.trim() || 'Transfer'}</span>
        </div>
        <div className="pt-summary-row">
          <span className="pt-summary-key">Payment Mode</span>
          <span className="pt-summary-val">{paymentModeLabel}</span>
        </div>
      </div>

      <div className="pt-panel-divider" />

      {lastReceipt ? (
        <div className="pt-success-box">
          <p className="pt-success-title">Transaction Successful</p>
          <p className="pt-success-desc">
            ₹{formatINR(lastReceipt.amount)} paid to {lastReceipt.title.replace('Transfer to ', '')}.
          </p>
          <button
            type="button"
            className="pt-utr-chip"
            onClick={() => onCopyText(lastReceipt.utr, 'UTR Reference')}
          >
            UTR: {lastReceipt.utr} (Copy)
          </button>
          <div className="pt-receipt-actions">
            <button
              type="button"
              className="pt-btn-outline pt-receipt-btn"
              onClick={() => onDownloadReceipt(lastReceipt)}
            >
              Download Receipt
            </button>
            <button
              type="button"
              className="pt-btn-navy pt-receipt-btn"
              onClick={handleMakeAnotherClick}
            >
              New Transfer
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="pt-pin-section">
            <div className="pt-pin-head-row">
              <p className="pt-pin-label">Enter {pinLength}-Digit UPI PIN</p>
              {hasAnyDigit && (
                <button
                  type="button"
                  className="pt-pin-toggle-btn"
                  aria-label={showAllPin ? 'Hide UPI PIN digits' : 'Show UPI PIN digits'}
                  onClick={() => {
                    clearAllTimers();
                    setRevealedMap({});
                    setShowAllPin((prev) => !prev);
                  }}
                >
                  {showAllPin ? (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <span>Show</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div
              className="pt-pin-boxes"
              role="group"
              aria-label={`Enter ${pinLength}-digit UPI PIN`}
            >
              {pinDigits.map((digit, idx) => {
                const isRevealed = Boolean(digit) && (Boolean(revealedMap[idx]) || showAllPin);
                const isMasked = Boolean(digit) && !isRevealed;
                const displayValue = !digit ? '' : isRevealed ? digit : '•';

                const boxClass = [
                  'pt-pin-digit',
                  digit ? 'filled' : '',
                  isRevealed ? 'revealed' : '',
                  isMasked ? 'masked' : '',
                  pinError && !digit ? 'has-error' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={`UPI PIN digit ${idx + 1}`}
                    placeholder=""
                    className={boxClass}
                    value={displayValue}
                    disabled={isProcessing}
                    onFocus={handleFocus}
                    onChange={(e) => handleDigitChange(idx, e)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={handlePaste}
                  />
                );
              })}
            </div>

            {pinError && <p className="pt-pin-error">{pinError}</p>}
            <p className="pt-pin-note">
              Encrypted by NPCI. Never share your UPI PIN with anyone.
            </p>
          </div>

          <div className="pt-auth-actions">
            <button
              type="button"
              className="pt-btn-cancel"
              disabled={isProcessing}
              onClick={handleCancelClick}
            >
              Cancel
            </button>
            <button
              type="button"
              className="pt-btn-authorize"
              disabled={isProcessing}
              onClick={handleAuthorizeClick}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>
                {isProcessing ? 'Processing...' : `Authorize & Pay ₹${formatINR(amount, false)}`}
              </span>
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
