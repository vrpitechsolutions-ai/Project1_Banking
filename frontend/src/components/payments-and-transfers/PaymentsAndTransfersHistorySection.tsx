import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { HistoryTableRow } from './paymentsAndTransfersTypes';
import {
  extractNormalizedDigits,
  formatINR,
  normalizeQueryForMatch,
  validateBankingSearchQuery,
} from './paymentsAndTransfersTypes';

type DateRangeKey = 'oct-2024' | 'sep-2024' | 'all';
type StatusFilterKey = 'all' | 'Success' | 'Processing';
type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

const MONTH_MAP: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

const QUICK_VALID_EXAMPLES = ['9845012345', 'amit@upi', '429810482910', 'BESCOM'];

function getRowTimestamp(row: HistoryTableRow): number {
  if (row.date.toLowerCase() === 'just now') return Number.MAX_SAFE_INTEGER;
  const dateMatch = row.date.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!dateMatch) return 0;

  const day = Number(dateMatch[1]);
  const month = MONTH_MAP[dateMatch[2]] ?? 0;
  const year = Number(dateMatch[3]);

  let hours = 0;
  let minutes = 0;
  const timeMatch = row.time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (timeMatch) {
    hours = Number(timeMatch[1]) % 12;
    minutes = Number(timeMatch[2]);
    if (timeMatch[3].toUpperCase() === 'PM') hours += 12;
  }
  return new Date(year, month, day, hours, minutes).getTime();
}

function buildPageItems(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: Array<number | 'ellipsis'> = [1];
  if (currentPage > 3) items.push('ellipsis');

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }

  if (currentPage < totalPages - 2) items.push('ellipsis');
  items.push(totalPages);
  return items;
}

function renderRowAvatarIcon(row: HistoryTableRow) {
  if (row.avatarTone === 'amber') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
      </svg>
    );
  }
  if (row.avatarTone === 'indigo') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <rect width="12" height="19" x="6" y="2.5" rx="2.2" />
        <path d="M10.5 18h3" strokeLinecap="round" />
      </svg>
    );
  }
  if (row.avatarTone === 'green') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M21 12a9 9 0 0 1-15.3 6.3L3 16" />
        <path d="M3 21v-5h5" />
        <path d="M3 12a9 9 0 0 1 15.3-6.3L21 8" />
        <path d="M21 3v5h-5" />
      </svg>
    );
  }
  if (row.avatarTone === 'peach') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9.5" cy="12" r="4.5" />
        <circle cx="14.5" cy="12" r="4.5" />
      </svg>
    );
  }
  return row.initials;
}

interface PaymentsAndTransfersHistorySectionProps {
  rows: HistoryTableRow[];
  totalSpent: number;
  totalReceived: number;
  cashbackEarned: number;
  onViewDetails: (row: HistoryTableRow) => void;
  onDownloadPdfReceipt: (row: HistoryTableRow) => void;
  onDownloadCsv: (filteredRows: HistoryTableRow[]) => void;
}

export default function PaymentsAndTransfersHistorySection({
  rows,
  totalSpent,
  totalReceived,
  cashbackEarned,
  onViewDetails,
  onDownloadPdfReceipt,
  onDownloadCsv,
}: PaymentsAndTransfersHistorySectionProps) {
  const [dateRange, setDateRange] = useState<DateRangeKey>('oct-2024');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [strictSearch, setStrictSearch] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('date-desc');
  const [pageSize, setPageSize] = useState<number>(5);
  const [page, setPage] = useState<number>(1);

  const tableSectionRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const knownRowIds = useMemo(() => {
    const ids: string[] = [];
    rows.forEach((r) => {
      if (r.utr) ids.push(r.utr);
      const subDigits = extractNormalizedDigits(r.subtitle);
      if (subDigits) ids.push(subDigits);
      const accDigits = extractNormalizedDigits(r.accountLabel);
      if (accDigits) ids.push(accDigits);
    });
    return ids;
  }, [rows]);

  const searchValidation = useMemo(
    () =>
      validateBankingSearchQuery(searchTerm, {
        strict: strictSearch,
        knownIds: knownRowIds,
      }),
    [searchTerm, strictSearch, knownRowIds]
  );

  const isInvalidQuery = searchValidation.state === 'invalid';
  const isStructuredValid =
    searchValidation.state === 'valid' &&
    Boolean(
      searchValidation.kind &&
        ['mobile', 'upi', 'utr', 'account', 'consumer', 'amount'].includes(searchValidation.kind)
    );

  const filteredRows = useMemo(() => {
    if (isInvalidQuery) return [];

    const { text: q, digits: qDigits } = normalizeQueryForMatch(searchTerm);
    const amountQuery = q.includes('₹') ? q.replace(/[₹,\s]/g, '') : '';

    return rows.filter((row) => {
      const matchesDate = dateRange === 'all' || row.monthKey === dateRange;
      const matchesType = typeFilter === 'all' || row.typeLabel === typeFilter;
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;

      if (!q) return matchesDate && matchesType && matchesStatus;

      const rowDigits = extractNormalizedDigits(
        `${row.subtitle} ${row.utr} ${row.accountLabel} ${row.title}`
      );
      const matchesDigits = qDigits.length >= 3 && rowDigits.includes(qDigits);
      const matchesAmount =
        amountQuery.length > 0 && row.amount.toString().includes(amountQuery.replace(/\.00$/, ''));

      const matchesQuery =
        row.title.toLowerCase().includes(q) ||
        row.subtitle.toLowerCase().includes(q) ||
        row.utr.toLowerCase().includes(q) ||
        row.accountLabel.toLowerCase().includes(q) ||
        row.typeLabel.toLowerCase().includes(q) ||
        row.note.toLowerCase().includes(q) ||
        row.amount.toString().includes(q) ||
        matchesDigits ||
        matchesAmount;

      return matchesDate && matchesType && matchesStatus && matchesQuery;
    });
  }, [rows, dateRange, typeFilter, statusFilter, searchTerm, isInvalidQuery]);

  const sortedRows = useMemo(() => {
    const list = [...filteredRows];
    list.sort((a, b) => {
      if (sortKey === 'amount-desc') return b.amount - a.amount;
      if (sortKey === 'amount-asc') return a.amount - b.amount;
      const diff = getRowTimestamp(a) - getRowTimestamp(b);
      return sortKey === 'date-asc' ? diff : -diff;
    });
    return list;
  }, [filteredRows, sortKey]);

  const totalRows = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageItems = buildPageItems(currentPage, totalPages);

  const startIndex = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalRows);

  const hasActiveFilters =
    dateRange !== 'oct-2024' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    searchTerm.length > 0 ||
    sortKey !== 'date-desc';

  const scrollToTableTop = () => {
    tableSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    setPage(clamped);
    scrollToTableTop();
  };

  const handleToggleDateSort = () => {
    setSortKey((prev) => (prev === 'date-desc' ? 'date-asc' : 'date-desc'));
    setPage(1);
  };

  const handleToggleAmountSort = () => {
    setSortKey((prev) => (prev === 'amount-desc' ? 'amount-asc' : 'amount-desc'));
    setPage(1);
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStrictSearch(true);
    setPage(1);
    searchInputRef.current?.focus();
  };

  const handleApplyExample = (example: string) => {
    setSearchTerm(example);
    setStrictSearch(false);
    setDateRange('all');
    setTypeFilter('all');
    setStatusFilter('all');
    setPage(1);
  };

  const handleResetFilters = () => {
    setDateRange('oct-2024');
    setTypeFilter('all');
    setStatusFilter('all');
    setSearchTerm('');
    setStrictSearch(false);
    setSortKey('date-desc');
    setPage(1);
  };

  const periodSuffix =
    searchTerm.trim() || typeFilter !== 'all' || statusFilter !== 'all'
      ? ' (filtered)'
      : dateRange === 'oct-2024'
      ? ' this month'
      : dateRange === 'sep-2024'
      ? ' last month'
      : ' total';

  const activePeriodLabel =
    dateRange === 'oct-2024'
      ? 'October 2024'
      : dateRange === 'sep-2024'
      ? 'September 2024'
      : 'all statements';

  return (
    <div className="pt-subview-stack">
      {/* 3 Monthly Summary Metric Cards */}
      <section className="pt-metrics-grid" aria-label="Monthly spending summary">
        <div className="pt-metric-card">
          <div className="pt-metric-icon pt-metric-blue" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </div>
          <div>
            <span className="pt-metric-label">Total Spent (This Month)</span>
            <div className="pt-metric-val">₹{formatINR(totalSpent)}</div>
          </div>
        </div>

        <div className="pt-metric-card">
          <div className="pt-metric-icon pt-metric-green" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 7 7 17" />
              <path d="M16 17H7V8" />
            </svg>
          </div>
          <div>
            <span className="pt-metric-label">Total Received (This Month)</span>
            <div className="pt-metric-val pt-metric-green-text">₹{formatINR(totalReceived)}</div>
          </div>
        </div>

        <div className="pt-metric-card">
          <div className="pt-metric-icon pt-metric-amber" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5Z" />
              <path d="M2 9.5a1 1 0 0 0 1 1h1" />
              <circle cx="15" cy="11" r="0.6" fill="currentColor" />
            </svg>
          </div>
          <div>
            <span className="pt-metric-label">Cashback &amp; Rewards Earned</span>
            <div className="pt-metric-val pt-metric-amber-text">₹{formatINR(cashbackEarned)}</div>
          </div>
        </div>
      </section>

      {/* Transaction History Panel */}
      <section
        ref={tableSectionRef}
        className="pt-panel pt-history-panel"
        aria-label="Transaction history table"
      >
        <div className="pt-history-head">
          <div>
            <h2 className="pt-panel-title">Transaction History</h2>
            <p className="pt-panel-sub">
              Filter by period, type, or status, or search by mobile number, UPI ID, payee name, or 12-digit UTR.
            </p>
          </div>

          <button
            type="button"
            className="pt-csv-btn"
            disabled={totalRows === 0 || isInvalidQuery}
            onClick={() => onDownloadCsv(sortedRows)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Download Statement (.CSV)</span>
          </button>
        </div>

        <div className="pt-filter-bar pt-filter-bar-aligned">
          <div className="pt-filter-field">
            <label htmlFor="pt-filter-date">DATE RANGE</label>
            <select
              id="pt-filter-date"
              className="pt-filter-select"
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value as DateRangeKey);
                setPage(1);
              }}
            >
              <option value="oct-2024">This Month (October 2024)</option>
              <option value="sep-2024">Previous Month (September 2024)</option>
              <option value="all">All Statements (Oct &amp; Sep)</option>
            </select>
          </div>

          <div className="pt-filter-field">
            <label htmlFor="pt-filter-type">TRANSACTION TYPE</label>
            <select
              id="pt-filter-type"
              className="pt-filter-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Types</option>
              <option value="UPI Transfer">UPI Transfer</option>
              <option value="Utility Bill">Utility Bill</option>
              <option value="Mobile Recharge">Mobile Recharge</option>
              <option value="Cashback Refund">Cashback Refund</option>
              <option value="Toll & Transit">Toll &amp; Transit</option>
            </select>
          </div>

          <div className="pt-filter-field">
            <label htmlFor="pt-filter-status">STATUS</label>
            <select
              id="pt-filter-status"
              className="pt-filter-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilterKey);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Processing">Processing</option>
            </select>
          </div>

          <div className="pt-filter-field">
            <label htmlFor="pt-filter-search">SEARCH TRANSACTIONS</label>
            <form onSubmit={handleSearchSubmit} noValidate>
              <div
                className={[
                  'pt-table-search-box',
                  searchValidation.state === 'invalid' ? 'pt-val-invalid' : '',
                  searchValidation.state === 'incomplete' ? 'pt-val-incomplete' : '',
                  isStructuredValid ? 'pt-val-valid' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.1">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  ref={searchInputRef}
                  id="pt-filter-search"
                  type="text"
                  placeholder="Mobile, UPI ID, Payee or UTR..."
                  aria-invalid={searchValidation.state === 'invalid'}
                  aria-describedby="pt-history-search-status"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setStrictSearch(false);
                    setPage(1);
                  }}
                />

                {searchValidation.state === 'invalid' && (
                  <span className="pt-val-icon invalid" aria-hidden="true">
                    !
                  </span>
                )}
                {isStructuredValid && (
                  <span className="pt-val-icon valid" aria-hidden="true">
                    ✓
                  </span>
                )}

                {searchTerm && (
                  <button
                    type="button"
                    className="pt-table-search-clear"
                    aria-label="Clear transaction search"
                    onClick={() => {
                      setSearchTerm('');
                      setStrictSearch(false);
                      setPage(1);
                    }}
                  >
                    ×
                  </button>
                )}

                <button
                  type="submit"
                  className="pt-table-search-submit"
                  aria-label="Validate and search transactions"
                  title="Search"
                >
                  Go
                </button>
              </div>
            </form>

            {searchValidation.message && (
              <p
                id="pt-history-search-status"
                role={searchValidation.state === 'invalid' ? 'alert' : 'status'}
                className={`pt-val-msg pt-val-msg-${searchValidation.state}`}
              >
                {isStructuredValid ? '✓ ' : ''}
                {searchValidation.message}
              </p>
            )}
          </div>
        </div>

        {hasActiveFilters && !isInvalidQuery && (
          <div className="pt-table-meta-bar">
            <span>
              {totalRows} {totalRows === 1 ? 'result' : 'results'} found in{' '}
              <strong>{activePeriodLabel}</strong> • Sorted by{' '}
              <strong>
                {sortKey === 'date-desc'
                  ? 'Newest First'
                  : sortKey === 'date-asc'
                  ? 'Oldest First'
                  : sortKey === 'amount-desc'
                  ? 'Amount (High → Low)'
                  : 'Amount (Low → High)'}
              </strong>
            </span>
            <button
              type="button"
              className="pt-reset-filters-btn"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>
        )}

        <div className="pt-table-scroll">
          <table className="pt-history-table">
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="pt-sort-btn"
                    onClick={handleToggleDateSort}
                    title="Sort by date"
                  >
                    <span>Date &amp; Time</span>
                    <span className="pt-sort-indicator" aria-hidden="true">
                      {sortKey === 'date-desc' ? '↓' : sortKey === 'date-asc' ? '↑' : '↕'}
                    </span>
                  </button>
                </th>
                <th>Transaction Details &amp; Payee</th>
                <th>Type</th>
                <th className="align-right">
                  <button
                    type="button"
                    className="pt-sort-btn align-right"
                    onClick={handleToggleAmountSort}
                    title="Sort by amount"
                  >
                    <span>Debit / Credit Amount</span>
                    <span className="pt-sort-indicator" aria-hidden="true">
                      {sortKey === 'amount-desc' ? '↓' : sortKey === 'amount-asc' ? '↑' : '↕'}
                    </span>
                  </button>
                </th>
                <th className="align-center">Status</th>
                <th className="align-right">Receipt &amp; Action</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="pt-empty-row">
                    {isInvalidQuery ? (
                      <div className="pt-empty-state pt-empty-invalid" role="alert">
                        <span className="pt-empty-badge-invalid">Invalid Input</span>
                        <p>{searchValidation.message}</p>
                        <div className="pt-val-chips">
                          {QUICK_VALID_EXAMPLES.map((ex) => (
                            <button
                              key={ex}
                              type="button"
                              className="pt-val-chip"
                              onClick={() => handleApplyExample(ex)}
                            >
                              Try {ex}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="pt-reset-filters-btn"
                          onClick={() => {
                            setSearchTerm('');
                            setStrictSearch(false);
                            setPage(1);
                          }}
                        >
                          Clear Search
                        </button>
                      </div>
                    ) : (
                      <div className="pt-empty-state">
                        <p>
                          No{' '}
                          {statusFilter !== 'all' ? <strong>{statusFilter} </strong> : ''}
                          {typeFilter !== 'all' ? <strong>{typeFilter} </strong> : ''}
                          transactions found in <strong>{activePeriodLabel}</strong>
                          {searchTerm.trim() ? ` for "${searchTerm.trim()}"` : ''}.
                        </p>
                        <div className="pt-empty-actions">
                          {dateRange !== 'all' && (
                            <button
                              type="button"
                              className="pt-btn-secondary"
                              onClick={() => {
                                setDateRange('all');
                                setPage(1);
                              }}
                            >
                              Search All Statements
                            </button>
                          )}
                          <button
                            type="button"
                            className="pt-reset-filters-btn"
                            onClick={handleResetFilters}
                          >
                            Reset All Filters
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.id}>
                    <td className="pt-date-cell">
                      <strong>{row.date}</strong>
                      <span>{row.time}</span>
                    </td>
                    <td>
                      <div className="pt-payee-cell">
                        <span className={`pt-row-avatar tone-${row.avatarTone}`}>
                          {renderRowAvatarIcon(row)}
                        </span>
                        <div>
                          <button
                            type="button"
                            className="pt-row-title-btn"
                            onClick={() => onViewDetails(row)}
                          >
                            {row.title}
                          </button>
                          <div className="pt-row-sub">{row.subtitle}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`pt-type-pill ${row.typeTone}`}>{row.typeLabel}</span>
                    </td>
                    <td
                      className={`align-right pt-amt-cell ${
                        row.direction === 'credit' ? 'credit' : 'debit'
                      }`}
                    >
                      {row.direction === 'credit' ? '+' : '-'}₹{formatINR(row.amount)}
                    </td>
                    <td className="align-center">
                      <span
                        className={`pt-status-pill ${
                          row.status === 'Success' ? 'success' : 'processing'
                        }`}
                      >
                        {row.status === 'Success' ? (
                          <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                              <circle cx="12" cy="12" r="9.5" />
                              <path d="m8.5 12 2.4 2.4 4.8-4.8" />
                            </svg>
                            <span>Success</span>
                          </>
                        ) : (
                          <>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                              <circle cx="12" cy="12" r="9.5" />
                              <path d="M8.5 12h7" />
                            </svg>
                            <span>Processing</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="align-right">
                      {row.hasPdf ? (
                        <div className="pt-action-cell">
                          <button
                            type="button"
                            className="pt-pdf-btn"
                            onClick={() => onDownloadPdfReceipt(row)}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <path d="M9 13h6M9 17h4" />
                            </svg>
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            className="pt-details-btn"
                            onClick={() => onViewDetails(row)}
                          >
                            Details
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="pt-pending-btn"
                          onClick={() => onViewDetails(row)}
                          title="View processing status"
                        >
                          Receipt Pending
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-pagination-bar">
          <div className="pt-pagination-left">
            <span className="pt-pagination-info">
              Showing {startIndex} to {endIndex} of {totalRows}{' '}
              {totalRows === 1 ? 'transaction' : 'transactions'}
              {periodSuffix}
            </span>

            <label className="pt-page-size-wrap" htmlFor="pt-page-size">
              <span>Rows:</span>
              <select
                id="pt-page-size"
                className="pt-page-size-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>
          </div>

          <nav className="pt-pagination-controls" aria-label="Transaction table pages">
            <button
              type="button"
              className="pt-page-btn"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              Previous
            </button>

            {pageItems.map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`e-${idx}`} className="pt-pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`pt-page-btn num ${currentPage === item ? 'active' : ''}`}
                  aria-label={`Go to page ${item}`}
                  aria-current={currentPage === item ? 'page' : undefined}
                  onClick={() => goToPage(item)}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              className="pt-page-btn"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              Next
            </button>
          </nav>
        </div>
      </section>
    </div>
  );
}
