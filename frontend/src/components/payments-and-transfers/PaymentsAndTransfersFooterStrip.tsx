interface PaymentsAndTransfersFooterStripProps {
  onShowInfo: (msg: string) => void;
}

export default function PaymentsAndTransfersFooterStrip({
  onShowInfo,
}: PaymentsAndTransfersFooterStripProps) {
  return (
    <div className="pt-bottom-stack">
      <div className="pt-trust-outer">
        <section className="pt-trust-strip" aria-label="Security and compliance assurances">
          <div className="pt-trust-item">
            <span className="pt-trust-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <div>
              <strong>NPCI Certified UPI 2.0</strong>
              <p>Operated under licensed direct member bank framework with instant dispute redressal.</p>
            </div>
          </div>

          <div className="pt-trust-item">
            <span className="pt-trust-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="9.5" />
                <path d="M14.8 9.2a3.3 3.3 0 0 0-5.4 2.8c0 2 1.5 3.3 3.1 3.3 1.2 0 2.2-.6 2.7-1.6" />
              </svg>
            </span>
            <div>
              <strong>RBI Master Directions</strong>
              <p>Full adherence to Reserve Bank of India prepaid payment instruments &amp; digital privacy guidelines.</p>
            </div>
          </div>

          <div className="pt-trust-item">
            <span className="pt-trust-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2 4 5.5v5.6c0 5.1 3.4 9.8 8 10.9 4.6-1.1 8-5.8 8-10.9V5.5L12 2Zm3.1 10.5v3.2a1 1 0 0 1-1 1H9.9a1 1 0 0 1-1-1v-3.2a1 1 0 0 1 1-1h.3v-1a1.8 1.8 0 0 1 3.6 0v1h.3a1 1 0 0 1 1 1Zm-2.4-2a.7.7 0 0 0-1.4 0v1h1.4v-1Z" />
              </svg>
            </span>
            <div>
              <strong>256-Bit SSL Encryption</strong>
              <p>End-to-end tokenized payment payloads ensuring complete biometric &amp; credential security.</p>
            </div>
          </div>

          <div className="pt-trust-item">
            <span className="pt-trust-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </svg>
            </span>
            <div>
              <strong>24×7 Pan-India Support</strong>
              <p>
                Toll-free priority hotline: <span className="pt-trust-phone">1800-123-4567</span>{' '}
                <strong>with regional language desks.</strong>
              </p>
            </div>
          </div>
        </section>
      </div>

      <footer className="pt-footer">
        <div className="pt-footer-inner">
          <div className="pt-footer-brand-col">
            <div className="pt-footer-brand-row">
              <span className="pt-logo-lockup" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="3" width="20" height="18" rx="4.5" fill="#0B327A" />
                  <rect x="6.5" y="7.5" width="11" height="2.2" rx="1.1" fill="#FFFFFF" />
                  <rect x="6.5" y="11" width="8.5" height="2.2" rx="1.1" fill="#FFFFFF" />
                  <rect x="6.5" y="14.5" width="11" height="2.2" rx="1.1" fill="#F59E0B" />
                </svg>
                <span className="pt-logo-mini-text">
                  <span className="pt-mini-top">BHARAT</span>
                  <span className="pt-mini-bot">COMMERCE</span>
                </span>
              </span>
              <span className="pt-footer-brand-name">Bharat Commerce &amp; Pay</span>
            </div>
            <p>
              © 2025 Bharat Commerce &amp; Pay. Regulated under RBI Guidelines &amp; NPCI (National
              Payments Corporation of India) Certified. 100% Secure 256-Bit SSL Encrypted.
            </p>
          </div>

          <div className="pt-footer-links-col">
            <div className="pt-footer-links-row">
              <button type="button" onClick={() => onShowInfo('NPCI UPI 2.0 Compliance Notice')}>
                NPCI Compliance
              </button>
              <button type="button" onClick={() => onShowInfo('RBI Master Directions')}>
                RBI Framework
              </button>
              <button type="button" onClick={() => onShowInfo('Privacy Policy')}>
                Privacy Policy
              </button>
              <button type="button" onClick={() => onShowInfo('Terms of Service')}>
                Terms of Service
              </button>
            </div>
            <div className="pt-footer-links-row">
              <button type="button" onClick={() => onShowInfo('Security & Fraud Prevention')}>
                Security &amp; Fraud Prevention
              </button>
              <button type="button" onClick={() => onShowInfo('Grievance Redressal Desk')}>
                Grievance Redressal
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}