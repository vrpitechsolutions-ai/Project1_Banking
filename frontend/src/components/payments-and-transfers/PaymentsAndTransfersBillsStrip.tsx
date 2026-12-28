import { useState } from 'react';
import type { FormEvent } from 'react';
import type { UtilityBillerOption } from './paymentsAndTransfersTypes';
import {
  UTILITY_BILLER_OPTIONS,
  formatINR,
  validateBillAmount,
  validateConsumerId,
} from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersBillsStripProps {
  onPayUtility: (payload: {
    biller: UtilityBillerOption;
    consumerId: string;
    amount: number;
  }) => void;
  onViewAllBillers: () => void;
}

function renderUtilityIcon(id: string) {
  switch (id) {
    case 'electricity':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
        </svg>
      );
    case 'mobile':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="12" height="19" x="6" y="2.5" rx="2.2" />
          <path d="M10.5 18h3" strokeLinecap="round" />
        </svg>
      );
    case 'broadband':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M2.5 9a15 15 0 0 1 19 0" />
          <path d="M6 12.8a10 10 0 0 1 12 0" />
          <path d="M9.5 16.4a5 5 0 0 1 5 0" />
          <circle cx="12" cy="19.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'water':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2.7 6.3 9.2a7.5 7.5 0 1 0 11.4 0Z" />
        </svg>
      );
    case 'dth':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="19" height="13" x="2.5" y="4" rx="2" />
          <path d="M8.5 20h7M12 17v3" strokeLinecap="round" />
        </svg>
      );
    case 'lpg':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5V3.5h6V5" />
          <path d="M12 3.5V7" />
          <path d="M8 7h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z" />
          <path d="M5 13h14" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 17H3a1 1 0 0 1-1-1v-4l2-5a2 2 0 0 1 2-1h12a2 2 0 0 1 2 1l2 5v4a1 1 0 0 1-1 1h-2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
          <path d="M9 17h6M3 12h18" />
        </svg>
      );
  }
}

export default function PaymentsAndTransfersBillsStrip({
  onPayUtility,
  onViewAllBillers,
}: PaymentsAndTransfersBillsStripProps) {
  const [selectedBiller, setSelectedBiller] = useState<UtilityBillerOption | null>(null);
  const [consumerId, setConsumerId] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const openBillerModal = (biller: UtilityBillerOption) => {
    setSelectedBiller(biller);
    setConsumerId(biller.defaultConsumer);
    setAmountInput(String(biller.defaultAmount));
    setSubmitted(false);
  };

  const consumerCheck = selectedBiller
    ? validateConsumerId(consumerId, selectedBiller.id, submitted)
    : { state: 'idle' as const, message: '' };

  const amountCheck = validateBillAmount(amountInput, submitted);

  const isFormValid =
    consumerCheck.state === 'valid' && amountCheck.state === 'valid';

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedBiller) return;
    setSubmitted(true);

    const strictConsumer = validateConsumerId(consumerId, selectedBiller.id, true);
    const strictAmount = validateBillAmount(amountInput, true);

    if (strictConsumer.state !== 'valid' || strictAmount.state !== 'valid') {
      return;
    }

    onPayUtility({
      biller: selectedBiller,
      consumerId: consumerId.trim(),
      amount: Number(amountInput.trim()),
    });
    setSelectedBiller(null);
  };

  const consumerLabel =
    selectedBiller?.id === 'mobile'
      ? '10-Digit Mobile Number'
      : selectedBiller?.id === 'fastag'
      ? 'Vehicle Number (FASTag)'
      : 'Consumer / Account ID';

  const consumerPlaceholder =
    selectedBiller?.id === 'mobile'
      ? 'e.g. 9845012345'
      : selectedBiller?.id === 'fastag'
      ? 'e.g. KA-01-MJ-9921'
      : 'Enter consumer/account ID';

  return (
    <section className="pt-section" aria-label="Bills and utility recharges">
      <div className="pt-bills-strip-head">
        <div>
          <h2 className="pt-section-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#0B2D70">
              <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
            </svg>
            <span>Bills &amp; Utility Recharges</span>
            <span className="pt-bbps-badge">BBPS ASSURED</span>
          </h2>
          <p className="pt-panel-sub">
            Instant receipt generation with NPCI Bharat BillPay verified providers.
          </p>
        </div>

        <button type="button" className="pt-view-all-link" onClick={onViewAllBillers}>
          View All 24 Billers →
        </button>
      </div>

      <div className="pt-utility-grid">
        {UTILITY_BILLER_OPTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="pt-utility-tile"
            onClick={() => openBillerModal(item)}
          >
            <span
              className={`pt-utility-icon-circle ${
                item.id === 'lpg' ? 'pt-utility-amber' : ''
              }`}
            >
              {renderUtilityIcon(item.id)}
            </span>
            <span className="pt-utility-label">{item.label}</span>
            <span className="pt-utility-sub">{item.subtitle}</span>
          </button>
        ))}
      </div>

      {selectedBiller && (
        <div
          className="pt-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedBiller(null)}
        >
          <div className="pt-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pt-modal-head">
              <div>
                <h3 className="pt-modal-title">{selectedBiller.provider}</h3>
                <p className="pt-modal-sub">BBPS Assured • Zero convenience fee</p>
              </div>
              <button
                type="button"
                className="pt-modal-close"
                aria-label="Close"
                onClick={() => setSelectedBiller(null)}
              >
                ×
              </button>
            </div>

            <form className="pt-modal-form" onSubmit={handleSubmit} noValidate>
              <div className="pt-field-group">
                <label className="pt-field-label" htmlFor="pt-biller-consumer">
                  {consumerLabel}
                </label>
                <div className="pt-input-wrap">
                  <input
                    id="pt-biller-consumer"
                    type="text"
                    placeholder={consumerPlaceholder}
                    aria-invalid={consumerCheck.state === 'invalid'}
                    className={[
                      'pt-input with-right-icon',
                      consumerCheck.state === 'invalid' ? 'pt-val-invalid' : '',
                      consumerCheck.state === 'incomplete' ? 'pt-val-incomplete' : '',
                      consumerCheck.state === 'valid' ? 'pt-val-valid' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    value={consumerId}
                    onChange={(e) => {
                      setConsumerId(e.target.value);
                      setSubmitted(false);
                    }}
                  />
                  {consumerCheck.state === 'invalid' && (
                    <span className="pt-val-icon invalid pt-val-icon-abs" aria-hidden="true">
                      !
                    </span>
                  )}
                  {consumerCheck.state === 'valid' && (
                    <span className="pt-val-icon valid pt-val-icon-abs" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </div>
                {consumerCheck.message && (
                  <p
                    role={consumerCheck.state === 'invalid' ? 'alert' : 'status'}
                    className={`pt-val-msg pt-val-msg-${consumerCheck.state}`}
                  >
                    {consumerCheck.state === 'valid' ? '✓ ' : ''}
                    {consumerCheck.message}
                  </p>
                )}
              </div>

              <div className="pt-field-group">
                <label className="pt-field-label" htmlFor="pt-biller-amount">
                  Amount (₹10 – ₹1,00,000)
                </label>
                <div
                  className={[
                    'pt-amount-box',
                    amountCheck.state === 'invalid' ? 'pt-val-invalid' : '',
                    amountCheck.state === 'incomplete' ? 'pt-val-incomplete' : '',
                    amountCheck.state === 'valid' ? 'pt-val-valid' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="pt-rupee-sign">₹</span>
                  <input
                    id="pt-biller-amount"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter amount"
                    aria-invalid={amountCheck.state === 'invalid'}
                    className="pt-amount-input"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setSubmitted(false);
                    }}
                  />
                  {amountCheck.state === 'invalid' && (
                    <span className="pt-val-icon invalid" aria-hidden="true">
                      !
                    </span>
                  )}
                  {amountCheck.state === 'valid' && (
                    <span className="pt-val-icon valid" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </div>
                {amountCheck.message && (
                  <p
                    role={amountCheck.state === 'invalid' ? 'alert' : 'status'}
                    className={`pt-val-msg pt-val-msg-${amountCheck.state}`}
                  >
                    {amountCheck.state === 'valid' ? '✓ ' : ''}
                    {amountCheck.message}
                  </p>
                )}
              </div>

              <div className="pt-modal-actions">
                <button
                  type="button"
                  className="pt-btn-cancel"
                  onClick={() => setSelectedBiller(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pt-btn-navy pt-modal-submit"
                  disabled={!isFormValid && submitted}
                >
                  Pay ₹{formatINR(/^\d+$/.test(amountInput) ? Number(amountInput) : 0, false)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
