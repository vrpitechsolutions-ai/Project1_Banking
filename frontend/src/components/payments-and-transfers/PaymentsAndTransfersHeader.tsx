import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type {
  BankAccount,
  Beneficiary,
  BillItem,
  LocationOption,
  MainViewKey,
  NotificationItem,
  TransactionRecord,
} from './paymentsAndTransfersTypes';
import {
  LOCATION_OPTIONS,
  extractNormalizedDigits,
  formatINR,
  normalizeQueryForMatch,
  validateBankingSearchQuery,
  validatePincode,
} from './paymentsAndTransfersTypes';

interface PaymentsAndTransfersHeaderProps {
  activeView: MainViewKey;
  onViewChange: (view: MainViewKey) => void;
  selectedLocation: LocationOption;
  onLocationChange: (loc: LocationOption) => void;
  walletBalance: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  beneficiaries: Beneficiary[];
  accounts: BankAccount[];
  bills: BillItem[];
  transactions: TransactionRecord[];
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectSearchBeneficiary: (ben: Beneficiary) => void;
  onOpenAddMoney: () => void;
  onFocusAccount: (id: 'hdfc' | 'sbi' | 'icici') => void;
  onCopyText: (value: string, label: string) => void;
  onShowToast: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

type OpenMenu = 'none' | 'location' | 'notifications' | 'help' | 'profile' | 'ssl';

const HEADER_SEARCH_EXAMPLES = ['amit@upi', '9845012345', 'BESCOM', 'HDFC'];

function BrandLockup() {
  return (
    <span className="pt-logo-lockup" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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
  );
}

export default function PaymentsAndTransfersHeader({
  activeView,
  onViewChange,
  selectedLocation,
  onLocationChange,
  walletBalance,
  searchQuery,
  onSearchChange,
  beneficiaries,
  accounts,
  bills,
  transactions,
  notifications,
  onMarkAllRead,
  onSelectSearchBeneficiary,
  onOpenAddMoney,
  onFocusAccount,
  onCopyText,
  onShowToast,
}: PaymentsAndTransfersHeaderProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>('none');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customPincode, setCustomPincode] = useState('');
  const [pincodeSubmitted, setPincodeSubmitted] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const subtabsRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Partial<Record<MainViewKey, HTMLButtonElement | null>>>({});

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
        setSearchFocused(false);
      }
    };
    const handleEsc = (e: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu('none');
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Glide the active underline smoothly via DOM refs
  useEffect(() => {
    let cancelled = false;

    const updateIndicator = () => {
      if (cancelled) return;
      const activeBtn = tabRefs.current[activeView];
      const indicator = indicatorRef.current;
      if (!activeBtn || !indicator) return;
      indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
      indicator.style.width = `${activeBtn.offsetWidth}px`;
      indicator.style.opacity = '1';
    };

    updateIndicator();
    const rafId = window.requestAnimationFrame(updateIndicator);

    if (document.fonts?.ready) {
      document.fonts.ready.then(updateIndicator).catch(() => {});
    }

    const container = subtabsRef.current;
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(updateIndicator);
      observer.observe(container);
    }

    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeView]);

  const knownSearchIds = useMemo(() => {
    const list: string[] = [];
    beneficiaries.forEach((b) => {
      if (b.accountNumber) list.push(b.accountNumber);
    });
    accounts.forEach((a) => {
      const d = extractNormalizedDigits(a.mask);
      if (d) list.push(d);
    });
    bills.forEach((b) => {
      if (b.consumerNo) list.push(b.consumerNo);
    });
    transactions.forEach((t) => {
      if (t.utr) list.push(t.utr);
      if (t.counterparty) list.push(t.counterparty);
    });
    return list;
  }, [beneficiaries, accounts, bills, transactions]);

  const searchValidation = useMemo(
    () =>
      validateBankingSearchQuery(searchQuery, {
        strict: searchSubmitted,
        knownIds: knownSearchIds,
      }),
    [searchQuery, searchSubmitted, knownSearchIds]
  );

  const pincodeValidation = useMemo(
    () => validatePincode(customPincode, pincodeSubmitted),
    [customPincode, pincodeSubmitted]
  );

  const isStructuredValid =
    searchValidation.state === 'valid' &&
    Boolean(
      searchValidation.kind &&
        ['mobile', 'upi', 'utr', 'account', 'consumer', 'amount'].includes(searchValidation.kind)
    );

  const toggleMenu = (menu: OpenMenu) => {
    setOpenMenu((prev) => (prev === menu ? 'none' : menu));
    setSearchFocused(false);
    if (menu === 'location') setPincodeSubmitted(false);
  };

  const handleNavClick = (view: MainViewKey) => {
    onViewChange(view);
    setMobileMenuOpen(false);
    setOpenMenu('none');

    const container = subtabsRef.current;
    if (container && container.scrollWidth > container.clientWidth) {
      tabRefs.current[view]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  };

  const handleSearchInputChange = (value: string) => {
    onSearchChange(value);
    setSearchSubmitted(false);
    setSearchFocused(true);
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const check = validateBankingSearchQuery(searchQuery, {
        strict: true,
        knownIds: knownSearchIds,
      });
      setSearchSubmitted(true);
      if (check.state === 'invalid') {
        onShowToast(check.message, 'error');
      } else if (check.state === 'valid' && searchQuery.trim()) {
        onShowToast(check.message || `Showing results for "${searchQuery.trim()}"`, 'info');
      }
    }
  };

  const handleApplyPincode = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPincodeSubmitted(true);
    const check = validatePincode(customPincode, true);
    if (check.state !== 'valid') {
      onShowToast(check.message || 'Enter a valid 6-digit Indian pincode.', 'error');
      return;
    }
    const cleaned = customPincode.trim();
    const existing = LOCATION_OPTIONS.find((loc) => loc.pincode === cleaned);
    onLocationChange(existing ?? { pincode: cleaned, city: 'India' });
    setCustomPincode('');
    setPincodeSubmitted(false);
    setOpenMenu('none');
    onShowToast(`Service location updated to ${cleaned}.`, 'success');
  };

  const normalized = normalizeQueryForMatch(searchQuery);
  const q = normalized.text;
  const qDigits = normalized.digits;

  const isInvalidSearch = searchValidation.state === 'invalid';

  const matchedBeneficiaries = isInvalidSearch
    ? []
    : q
    ? beneficiaries.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.upiId.toLowerCase().includes(q) ||
          b.bankName.toLowerCase().includes(q) ||
          (qDigits.length >= 4 && b.accountNumber.includes(qDigits))
      )
    : beneficiaries.slice(0, 2);

  const matchedBills = isInvalidSearch
    ? []
    : q
    ? bills.filter(
        (b) =>
          b.provider.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.consumerNo.toLowerCase().includes(q) ||
          (qDigits.length >= 4 && extractNormalizedDigits(b.consumerNo).includes(qDigits))
      )
    : bills.filter((b) => !b.paid).slice(0, 2);

  const matchedAccounts = isInvalidSearch
    ? []
    : q
    ? accounts.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.mask.includes(q) ||
          (a.ifsc && a.ifsc.toLowerCase().includes(q)) ||
          (a.upiId && a.upiId.toLowerCase().includes(q)) ||
          (qDigits.length >= 3 && extractNormalizedDigits(a.mask).includes(qDigits))
      )
    : [];

  const matchedTxns = isInvalidSearch
    ? []
    : q
    ? transactions.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.counterparty.toLowerCase().includes(q) ||
          t.utr.includes(q) ||
          (qDigits.length >= 4 && extractNormalizedDigits(t.utr).includes(qDigits))
      )
    : [];

  const hasSearchResults =
    matchedBeneficiaries.length > 0 ||
    matchedBills.length > 0 ||
    matchedAccounts.length > 0 ||
    matchedTxns.length > 0;

  const searchBoxClass = [
    'pt-search-box',
    searchValidation.state === 'invalid' ? 'pt-val-invalid' : '',
    searchValidation.state === 'incomplete' ? 'pt-val-incomplete' : '',
    isStructuredValid ? 'pt-val-valid' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className="pt-header-wrap" ref={headerRef}>
      <div className="pt-topbar">
        <div className="pt-topbar-inner">
          <button
            type="button"
            className="pt-mobile-menu-btn"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              {mobileMenuOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 6h16" />
                  <path d="M4 12h16" />
                  <path d="M4 18h16" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            className="pt-brand"
            onClick={() => handleNavClick('transfers')}
            title="Bharat Commerce & Pay"
          >
            <BrandLockup />
            <span className="pt-brand-text">
              Bharat
              <br />
              Commerce &amp;
              <br />
              Pay
            </span>
          </button>

          {/* Location Dropdown with Validated Pincode */}
          <div className="pt-dropdown-anchor pt-desktop-only">
            <button
              type="button"
              className="pt-location-box"
              aria-expanded={openMenu === 'location'}
              onClick={() => toggleMenu('location')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0B2D70" strokeWidth="2.1">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="pt-loc-pin">{selectedLocation.pincode}</span>
              <span className="pt-loc-city">{selectedLocation.city}</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {openMenu === 'location' && (
              <div className="pt-popover pt-popover-left">
                <p className="pt-popover-title">Select Service City / Pincode</p>
                <div className="pt-popover-list">
                  {LOCATION_OPTIONS.map((loc) => (
                    <button
                      key={loc.pincode}
                      type="button"
                      className={`pt-popover-option ${
                        loc.pincode === selectedLocation.pincode ? 'selected' : ''
                      }`}
                      onClick={() => {
                        onLocationChange(loc);
                        setCustomPincode('');
                        setPincodeSubmitted(false);
                        setOpenMenu('none');
                        onShowToast(`Location set to ${loc.pincode} ${loc.city}`, 'info');
                      }}
                    >
                      <span>
                        <strong>{loc.pincode}</strong> • {loc.city}
                      </span>
                      {loc.pincode === selectedLocation.pincode && (
                        <span className="pt-opt-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
                <form className="pt-pincode-form" onSubmit={handleApplyPincode} noValidate>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={7}
                    placeholder="Enter 6-digit pincode"
                    aria-invalid={pincodeValidation.state === 'invalid'}
                    className={
                      pincodeValidation.state === 'invalid'
                        ? 'pt-val-invalid'
                        : pincodeValidation.state === 'valid'
                        ? 'pt-val-valid'
                        : ''
                    }
                    value={customPincode}
                    onChange={(e) => {
                      setCustomPincode(e.target.value);
                      setPincodeSubmitted(false);
                    }}
                  />
                  <button type="submit">Apply</button>
                </form>
                {pincodeValidation.message && (
                  <p
                    role={pincodeValidation.state === 'invalid' ? 'alert' : 'status'}
                    className={`pt-val-msg pt-val-msg-${pincodeValidation.state}`}
                  >
                    {pincodeValidation.state === 'valid' ? '✓ ' : ''}
                    {pincodeValidation.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Spacious Validated Search Bar */}
          <div className="pt-dropdown-anchor pt-search-anchor pt-desktop-only">
            <div className={searchBoxClass}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.1">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                className="pt-search-input"
                placeholder="Search payee, mobile, UPI, bill or UTR..."
                aria-label="Global banking search"
                aria-invalid={searchValidation.state === 'invalid'}
                aria-describedby="pt-header-search-status"
                value={searchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  setOpenMenu('none');
                }}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />

              {searchValidation.state === 'invalid' && (
                <span className="pt-val-icon invalid" aria-hidden="true" title={searchValidation.message}>
                  !
                </span>
              )}
              {isStructuredValid && (
                <span className="pt-val-icon valid" aria-hidden="true" title={searchValidation.message}>
                  ✓
                </span>
              )}

              {searchQuery && (
                <button
                  type="button"
                  className="pt-search-clear"
                  aria-label="Clear search"
                  onClick={() => {
                    onSearchChange('');
                    setSearchSubmitted(false);
                  }}
                >
                  ×
                </button>
              )}
            </div>

            {!searchFocused && searchValidation.state === 'invalid' && (
              <p
                id="pt-header-search-status"
                role="alert"
                className="pt-floating-val-error"
              >
                {searchValidation.message}
              </p>
            )}

            {searchFocused && (
              <div className="pt-popover pt-search-popover">
                {searchValidation.state === 'invalid' && (
                  <div className="pt-val-banner invalid" role="alert" id="pt-header-search-status">
                    <span className="pt-val-banner-title">Invalid Input</span>
                    <p>{searchValidation.message}</p>
                    <div className="pt-val-chips">
                      {HEADER_SEARCH_EXAMPLES.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          className="pt-val-chip"
                          onClick={() => {
                            onSearchChange(ex);
                            setSearchSubmitted(false);
                          }}
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {searchValidation.state === 'incomplete' && (
                  <div className="pt-val-banner incomplete" role="status" id="pt-header-search-status">
                    {searchValidation.message}
                  </div>
                )}

                {isStructuredValid && (
                  <div className="pt-val-banner valid" role="status" id="pt-header-search-status">
                    ✓ {searchValidation.message}
                  </div>
                )}

                {!isInvalidSearch && !hasSearchResults ? (
                  <p className="pt-empty-search">
                    No matching payee, bill, mobile number, or UTR found.
                  </p>
                ) : (
                  !isInvalidSearch && (
                    <>
                      {matchedBeneficiaries.length > 0 && (
                        <div className="pt-search-group">
                          <span className="pt-search-group-label">Beneficiaries</span>
                          {matchedBeneficiaries.map((ben) => (
                            <button
                              key={ben.id}
                              type="button"
                              className="pt-popover-option"
                              onClick={() => {
                                onSelectSearchBeneficiary(ben);
                                onSearchChange('');
                                setSearchSubmitted(false);
                                setSearchFocused(false);
                              }}
                            >
                              <span>
                                <strong>{ben.name}</strong> ({ben.upiId})
                              </span>
                              <span className="pt-opt-tag">Pay</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedAccounts.length > 0 && (
                        <div className="pt-search-group">
                          <span className="pt-search-group-label">Linked Accounts</span>
                          {matchedAccounts.map((acc) => (
                            <button
                              key={acc.id}
                              type="button"
                              className="pt-popover-option"
                              onClick={() => {
                                if (!acc.isWallet) {
                                  onFocusAccount(acc.id as 'hdfc' | 'sbi' | 'icici');
                                } else {
                                  onOpenAddMoney();
                                }
                                onSearchChange('');
                                setSearchSubmitted(false);
                                setSearchFocused(false);
                              }}
                            >
                              <span>
                                <strong>{acc.name}</strong> {acc.mask}
                              </span>
                              <span className="pt-opt-tag">View</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedBills.length > 0 && (
                        <div className="pt-search-group">
                          <span className="pt-search-group-label">Bills &amp; Recharges</span>
                          {matchedBills.map((bill) => (
                            <button
                              key={bill.id}
                              type="button"
                              className="pt-popover-option"
                              onClick={() => {
                                onViewChange('bills');
                                onSearchChange('');
                                setSearchSubmitted(false);
                                setSearchFocused(false);
                              }}
                            >
                              <span>
                                <strong>{bill.provider}</strong> • ₹{formatINR(bill.amount, false)}
                              </span>
                              <span className="pt-opt-tag">Bill</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedTxns.length > 0 && (
                        <div className="pt-search-group">
                          <span className="pt-search-group-label">Transactions</span>
                          {matchedTxns.slice(0, 3).map((txn) => (
                            <button
                              key={txn.id}
                              type="button"
                              className="pt-popover-option"
                              onClick={() => {
                                onViewChange('history');
                                onSearchChange('');
                                setSearchSubmitted(false);
                                setSearchFocused(false);
                              }}
                            >
                              <span>
                                <strong>{txn.title}</strong> • ₹{formatINR(txn.amount, false)}
                              </span>
                              <span className="pt-opt-tag">UTR</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )
                )}
              </div>
            )}
          </div>

          <div className="pt-topbar-right">
            <button
              type="button"
              className="pt-wallet-pill"
              onClick={onOpenAddMoney}
              title="Click to add money to wallet"
            >
              <span className="pt-wallet-label">Wallet Balance</span>
              <span className="pt-wallet-amount">₹{formatINR(walletBalance)}</span>
            </button>

            <button type="button" className="pt-add-btn" onClick={onOpenAddMoney}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v8M8 12h8" />
              </svg>
              <span>Add Money</span>
            </button>

            {/* Notifications Bell */}
            <div className="pt-dropdown-anchor pt-icon-desktop">
              <button
                type="button"
                className="pt-icon-btn"
                aria-label="Notifications"
                aria-expanded={openMenu === 'notifications'}
                onClick={() => toggleMenu('notifications')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {unreadCount > 0 && <span className="pt-bell-dot">{unreadCount}</span>}
              </button>

              {openMenu === 'notifications' && (
                <div className="pt-popover pt-popover-right pt-notif-popover">
                  <div className="pt-popover-head">
                    <p className="pt-popover-title">Alerts &amp; Updates</p>
                    {unreadCount > 0 && (
                      <button type="button" className="pt-link-btn" onClick={onMarkAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="pt-notif-list">
                    {notifications.map((n) => (
                      <div key={n.id} className={`pt-notif-item ${!n.read ? 'unread' : ''}`}>
                        <span className={`pt-notif-tone pt-tone-${n.tone}`} />
                        <div>
                          <p className="pt-notif-title">{n.title}</p>
                          <p className="pt-notif-msg">{n.message}</p>
                          <span className="pt-notif-time">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help / Question Mark Icon */}
            <div className="pt-dropdown-anchor pt-icon-desktop">
              <button
                type="button"
                className="pt-icon-btn"
                aria-label="Help"
                aria-expanded={openMenu === 'help'}
                onClick={() => toggleMenu('help')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M9.2 9.2a2.8 2.8 0 0 1 5.4.9c0 1.9-2.6 2.5-2.6 3.9" />
                  <circle cx="12" cy="17" r="0.7" fill="currentColor" />
                </svg>
              </button>

              {openMenu === 'help' && (
                <div className="pt-popover pt-popover-right">
                  <p className="pt-popover-title">Help &amp; Banking Support</p>
                  <div className="pt-popover-list">
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        setOpenMenu('none');
                        onShowToast('Demo tip: Enter any 4 digits (e.g. 1234) as your UPI PIN.', 'info');
                      }}
                    >
                      <span>How to test UPI PIN?</span>
                      <span className="pt-opt-tag">Guide</span>
                    </button>
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        setOpenMenu('none');
                        onViewChange('history');
                      }}
                    >
                      <span>Download Payment Receipts</span>
                      <span className="pt-opt-tag">History</span>
                    </button>
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        setOpenMenu('none');
                        onCopyText('1800-123-4567', 'Support helpline');
                      }}
                    >
                      <span>24×7 Toll-Free: 1800-123-4567</span>
                      <span className="pt-opt-tag">Copy</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <span className="pt-header-divider pt-icon-desktop" aria-hidden="true" />

            {/* Profile Avatar */}
            <div className="pt-dropdown-anchor">
              <button
                type="button"
                className="pt-avatar"
                aria-label="Account profile"
                aria-expanded={openMenu === 'profile'}
                onClick={() => toggleMenu('profile')}
              >
                RS
              </button>

              {openMenu === 'profile' && (
                <div className="pt-popover pt-popover-right pt-profile-popover">
                  <div className="pt-profile-card">
                    <div className="pt-profile-avatar-lg">RS</div>
                    <div>
                      <p className="pt-profile-name">Rajesh S.</p>
                      <p className="pt-profile-meta">Premier Account • KYC Verified</p>
                    </div>
                  </div>
                  <div className="pt-popover-list">
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        onCopyText('rajesh@okhdfcbank', 'Primary UPI ID');
                        setOpenMenu('none');
                      }}
                    >
                      <span>UPI: rajesh@okhdfcbank</span>
                      <span className="pt-opt-tag">Copy</span>
                    </button>
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        setOpenMenu('none');
                        onViewChange('balances');
                      }}
                    >
                      <span>Manage Linked Bank Accounts</span>
                      <span className="pt-opt-tag">3</span>
                    </button>
                    <button
                      type="button"
                      className="pt-popover-option"
                      onClick={() => {
                        setOpenMenu('none');
                        onViewChange('history');
                      }}
                    >
                      <span>Statements &amp; Receipts</span>
                    </button>
                    <button
                      type="button"
                      className="pt-popover-option danger"
                      onClick={() => {
                        setOpenMenu('none');
                        onShowToast('Session locked safely (demo mode).', 'info');
                      }}
                    >
                      <span>Sign Out Securely</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer with Validated Search */}
      {mobileMenuOpen && (
        <div className="pt-mobile-drawer">
          <div
            className={[
              'pt-mobile-search',
              searchValidation.state === 'invalid' ? 'pt-val-invalid' : '',
              searchValidation.state === 'incomplete' ? 'pt-val-incomplete' : '',
              isStructuredValid ? 'pt-val-valid' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.1">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              placeholder="Search payee, mobile, UPI or UTR..."
              aria-invalid={searchValidation.state === 'invalid'}
              value={searchQuery}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            {searchQuery && (
              <button
                type="button"
                className="pt-search-clear"
                aria-label="Clear mobile search"
                onClick={() => {
                  onSearchChange('');
                  setSearchSubmitted(false);
                }}
              >
                ×
              </button>
            )}
          </div>
          {searchValidation.message && (
            <p
              role={searchValidation.state === 'invalid' ? 'alert' : 'status'}
              className={`pt-val-msg pt-val-msg-${searchValidation.state} pt-mobile-val-msg`}
            >
              {isStructuredValid ? '✓ ' : ''}
              {searchValidation.message}
            </p>
          )}

          <div className="pt-mobile-loc-row">
            <span className="pt-mobile-loc-label">City:</span>
            <select
              className="pt-mobile-loc-select"
              value={selectedLocation.pincode}
              onChange={(e) => {
                const loc = LOCATION_OPTIONS.find((l) => l.pincode === e.target.value);
                if (loc) onLocationChange(loc);
              }}
            >
              {LOCATION_OPTIONS.map((loc) => (
                <option key={loc.pincode} value={loc.pincode}>
                  {loc.pincode} — {loc.city}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-mobile-nav-grid">
            {(
              [
                ['dashboard', 'Dashboard'],
                ['transfers', 'Payments & Transfers'],
                ['balances', 'Check Balances'],
                ['bills', 'Bills & Recharges'],
                ['history', 'Transaction History'],
              ] as Array<[MainViewKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`pt-mobile-nav-btn ${activeView === key ? 'active' : ''}`}
                onClick={() => handleNavClick(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="pt-mobile-help-row">
            <button
              type="button"
              className="pt-link-btn"
              onClick={() => onCopyText('1800-123-4567', 'Support helpline')}
            >
              ? Help: 1800-123-4567
            </button>
            <button
              type="button"
              className="pt-link-btn"
              onClick={() => {
                onShowToast(`${unreadCount} unread alerts`, 'info');
                setMobileMenuOpen(false);
              }}
            >
              Alerts ({unreadCount})
            </button>
          </div>
        </div>
      )}

      {/* Sub-navigation Bar — All 5 Views with Smooth Sliding Indicator */}
      <div className="pt-subnav">
        <div className="pt-subnav-inner">
          <div
            className="pt-subtabs"
            ref={subtabsRef}
            role="tablist"
            aria-label="Payments & Transfers sections"
          >
            <button
              ref={(el) => {
                tabRefs.current.dashboard = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeView === 'dashboard'}
              className={`pt-subtab ${activeView === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNavClick('dashboard')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span>Dashboard</span>
            </button>

            <button
              ref={(el) => {
                tabRefs.current.transfers = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeView === 'transfers'}
              className={`pt-subtab ${activeView === 'transfers' ? 'active' : ''}`}
              onClick={() => handleNavClick('transfers')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.05">
                <path d="m16 3 4 4-4 4" />
                <path d="M20 7H8" />
                <path d="m8 21-4-4 4-4" />
                <path d="M16 17H4" />
              </svg>
              <span>Payments &amp; Transfers</span>
            </button>

            <button
              ref={(el) => {
                tabRefs.current.balances = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeView === 'balances'}
              className={`pt-subtab ${activeView === 'balances' ? 'active' : ''}`}
              onClick={() => handleNavClick('balances')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                <path d="M15 11h6v4h-6a2 2 0 0 1 0-4Z" />
                <circle cx="16.5" cy="13" r="0.7" fill="currentColor" />
              </svg>
              <span>Check Balances</span>
              <span className="pt-green-badge">3 Accounts</span>
            </button>

            <button
              ref={(el) => {
                tabRefs.current.bills = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeView === 'bills'}
              className={`pt-subtab ${activeView === 'bills' ? 'active' : ''}`}
              onClick={() => handleNavClick('bills')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
                <path d="M8 7h8M8 11h8M8 15h5" />
              </svg>
              <span>Bills &amp; Recharges</span>
            </button>

            <button
              ref={(el) => {
                tabRefs.current.history = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeView === 'history'}
              className={`pt-subtab ${activeView === 'history' ? 'active' : ''}`}
              onClick={() => handleNavClick('history')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.95">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l4 2" />
              </svg>
              <span>History</span>
            </button>

            <span ref={indicatorRef} className="pt-subtab-indicator" aria-hidden="true" />
          </div>

          <div className="pt-dropdown-anchor">
            <button
              type="button"
              className="pt-security-note"
              onClick={() => toggleMenu('ssl')}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>256-Bit SSL Encrypted • NPCI Certified UPI 2.0</span>
            </button>

            {openMenu === 'ssl' && (
              <div className="pt-popover pt-popover-right">
                <p className="pt-popover-title">Security Verification</p>
                <p className="pt-ssl-copy">
                  Your session uses TLS 1.3 encryption and NPCI-compliant UPI 2.0 authentication.
                  PIN inputs are kept in memory only for this demo.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}