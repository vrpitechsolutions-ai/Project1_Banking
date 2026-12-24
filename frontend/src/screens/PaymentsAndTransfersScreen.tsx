import { useEffect, useRef, useState } from 'react';
import PaymentsAndTransfersAuthCard from '../components/payments-and-transfers/PaymentsAndTransfersAuthCard';
import PaymentsAndTransfersBankCards from '../components/payments-and-transfers/PaymentsAndTransfersBankCards';
import PaymentsAndTransfersBillsStrip from '../components/payments-and-transfers/PaymentsAndTransfersBillsStrip';
import PaymentsAndTransfersFooterStrip from '../components/payments-and-transfers/PaymentsAndTransfersFooterStrip';
import PaymentsAndTransfersFormCard from '../components/payments-and-transfers/PaymentsAndTransfersFormCard';
import PaymentsAndTransfersHeader from '../components/payments-and-transfers/PaymentsAndTransfersHeader';
import PaymentsAndTransfersHistorySection from '../components/payments-and-transfers/PaymentsAndTransfersHistorySection';
import {
  AddMoneyModal,
  AutoTopupModal,
  PinVerifyModal,
  ReceiptModal,
  SendToBankModal,
} from '../components/payments-and-transfers/PaymentsAndTransfersModals';
import {
  PaymentsAndTransfersBillsView,
  PaymentsAndTransfersDashboardView,
  PaymentsAndTransfersHistoryView,
} from '../components/payments-and-transfers/PaymentsAndTransfersTabs';
import PaymentsAndTransfersWelcomeBanner from '../components/payments-and-transfers/PaymentsAndTransfersWelcomeBanner';
import type {
  AccountId,
  BankAccount,
  BankRail,
  Beneficiary,
  BillItem,
  HistoryTableRow,
  LocationOption,
  MainViewKey,
  NotificationItem,
  TransactionRecord,
  TransferMode,
  UtilityBillerOption,
} from '../components/payments-and-transfers/paymentsAndTransfersTypes';
import {
  INITIAL_BANK_ACCOUNTS,
  INITIAL_BILLS,
  INITIAL_HISTORY_ROWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  LOCATION_OPTIONS,
  RECENT_BENEFICIARIES,
  formatINR,
  generateUTR,
  getCurrentTimeLabel,
  isValidIfsc,
  isValidUpiOrMobile,
} from '../components/payments-and-transfers/paymentsAndTransfersTypes';
import './PaymentsAndTransfersScreen.css';

type ActiveModal =
  | { type: 'none' }
  | { type: 'add-money' }
  | { type: 'send-to-bank' }
  | { type: 'pin-verify'; accountId: AccountId }
  | { type: 'auto-topup' }
  | { type: 'receipt'; txn: TransactionRecord };

function inferAccountId(accountLabel: string): AccountId {
  if (accountLabel.includes('Wallet')) return 'wallet';
  if (accountLabel.includes('SBI') || accountLabel.includes('State Bank')) return 'sbi';
  if (accountLabel.includes('ICICI')) return 'icici';
  return 'hdfc';
}

function inferCategory(typeLabel: string): TransactionRecord['category'] {
  if (
    typeLabel === 'Utility Bill' ||
    typeLabel === 'Mobile Recharge' ||
    typeLabel === 'Toll & Transit'
  ) {
    return 'Bill';
  }
  if (typeLabel === 'Cashback Refund') return 'Wallet';
  return 'Transfer';
}

function mapRowToTransaction(row: HistoryTableRow): TransactionRecord {
  return {
    id: row.id,
    utr: row.utr,
    title: row.title,
    counterparty: row.subtitle,
    accountId: inferAccountId(row.accountLabel),
    accountLabel: row.accountLabel,
    type: row.direction,
    category: inferCategory(row.typeLabel),
    modeLabel: row.modeLabel,
    amount: row.amount,
    note: row.note,
    dateLabel: `${row.date} ${row.time}`,
    status: row.status,
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function PaymentsAndTransfersScreen() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const transferSectionRef = useRef<HTMLDivElement | null>(null);

  const [activeView, setActiveView] = useState<MainViewKey>('transfers');
  const [selectedLocation, setSelectedLocation] = useState<LocationOption>(LOCATION_OPTIONS[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const [accounts, setAccounts] = useState<BankAccount[]>(INITIAL_BANK_ACCOUNTS);
  const [bills, setBills] = useState<BillItem[]>(INITIAL_BILLS);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [historyRows, setHistoryRows] = useState<HistoryTableRow[]>(INITIAL_HISTORY_ROWS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    INITIAL_NOTIFICATIONS.map((n) => ({ ...n, read: true }))
  );

  const [totalSpent, setTotalSpent] = useState(32490);
  const [totalReceived, setTotalReceived] = useState(45000);
  const [cashbackEarned, setCashbackEarned] = useState(840);

  const [hiddenMap, setHiddenMap] = useState<Record<AccountId, boolean>>({
    hdfc: false,
    sbi: true,
    icici: true,
    wallet: false,
  });

  const [autoTopupEnabled, setAutoTopupEnabled] = useState(true);
  const [autoTopupThreshold, setAutoTopupThreshold] = useState(1000);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshingAccountId, setRefreshingAccountId] = useState<AccountId | 'all' | null>(null);

  const [mode, setMode] = useState<TransferMode>('upi');
  const [bankRail, setBankRail] = useState<BankRail>('IMPS');
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>('amit');
  const [payeeInput, setPayeeInput] = useState('amit@upi');
  const [beneficiaryName, setBeneficiaryName] = useState('Amit Kumar');
  const [bankAccountNumber, setBankAccountNumber] = useState('50100456982341');
  const [ifscCode, setIfscCode] = useState('HDFC0000240');
  const [verifiedName, setVerifiedName] = useState('Amit Kumar');
  const [amount, setAmount] = useState<number>(2500);
  const [remarks, setRemarks] = useState('Monthly Rent / Utilities');
  const [selectedAccountId, setSelectedAccountId] = useState<AccountId>('hdfc');

  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<TransactionRecord | null>(null);
  const [focusPinSignal, setFocusPinSignal] = useState(0);

  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' | 'error' } | null>(
    null
  );

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Payments & Transfers | Bharat Commerce & Pay';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3200);
  };

  const handleViewChange = (view: MainViewKey) => {
    setActiveView(view);
    pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAccount = (id: AccountId) => {
    setSelectedAccountId(id);
    setLastReceipt(null);
    setPinError('');
  };

  const handleJumpToTransfer = () => {
    setActiveView('transfers');
    window.setTimeout(() => {
      transferSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleCopyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied: ${value}`, 'info');
    } catch {
      showToast(`${label}: ${value}`, 'info');
    }
  };

  const pushNotification = (title: string, message: string, tone: 'green' | 'blue' | 'amber') => {
    setNotifications((prev) => [
      { id: `n-${Date.now()}`, title, message, time: 'Just now', read: false, tone },
      ...prev,
    ]);
  };

  const hdfcAcc = accounts.find((a) => a.id === 'hdfc') ?? accounts[0];
  const walletAcc = accounts.find((a) => a.id === 'wallet') ?? accounts[accounts.length - 1];
  const consolidatedBalance = hdfcAcc.balance + walletAcc.balance;
  const debitAccount = accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];
  const revealedTotal = accounts.reduce(
    (sum, acc) => (hiddenMap[acc.id] ? sum : sum + acc.balance),
    0
  );
  const hiddenExtraCount = (['sbi', 'icici'] as const).filter((id) => hiddenMap[id]).length;

  const handleRefreshAll = () => {
    setIsRefreshing(true);
    setRefreshingAccountId('all');
    window.setTimeout(() => {
      setIsRefreshing(false);
      setRefreshingAccountId(null);
      showToast('Live bank & wallet balances synced just now.', 'success');
    }, 700);
  };

  const handleFetchSingleBalance = (id: AccountId) => {
    setRefreshingAccountId(id);
    window.setTimeout(() => {
      setRefreshingAccountId(null);
      setHiddenMap((prev) => ({ ...prev, [id]: false }));
      const acc = accounts.find((a) => a.id === id);
      if (acc) showToast(`${acc.shortName} balance fetched: ₹${formatINR(acc.balance)}`, 'success');
    }, 600);
  };

  const handleToggleVisibility = (id: AccountId) => {
    const isCurrentlyHidden = hiddenMap[id];
    if (isCurrentlyHidden && (id === 'sbi' || id === 'icici')) {
      setActiveModal({ type: 'pin-verify', accountId: id });
      return;
    }
    setHiddenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleExtraBanks = () => {
    if (hiddenExtraCount > 0) {
      setHiddenMap((prev) => ({ ...prev, sbi: false, icici: false }));
      showToast('Demo mode: SBI & ICICI balances revealed.', 'success');
    } else {
      setHiddenMap((prev) => ({ ...prev, sbi: true, icici: true }));
      showToast('SBI & ICICI balances masked for privacy.', 'info');
    }
  };

  const handleFocusAccountFromSearch = (id: 'hdfc' | 'sbi' | 'icici') => {
    setSelectedAccountId(id);
    handleViewChange('balances');
    if (hiddenMap[id]) {
      if (id === 'hdfc') {
        setHiddenMap((prev) => ({ ...prev, hdfc: false }));
      } else {
        setActiveModal({ type: 'pin-verify', accountId: id });
      }
    } else {
      const acc = accounts.find((a) => a.id === id);
      if (acc) showToast(`${acc.name} balance: ₹${formatINR(acc.balance)}`, 'info');
    }
  };

  const handleSelectBeneficiary = (ben: Beneficiary) => {
    setSelectedBeneficiaryId(ben.id);
    setPayeeInput(ben.upiId);
    setBeneficiaryName(ben.name);
    setBankAccountNumber(ben.accountNumber);
    setIfscCode(ben.ifsc);
    setVerifiedName(ben.name);
    setLastReceipt(null);
    setPinError('');
    handleViewChange('transfers');
  };

  const handlePayeeInputChange = (val: string) => {
    setPayeeInput(val);
    const trimmed = val.trim();
    const matched = RECENT_BENEFICIARIES.find((b) => b.upiId === trimmed);
    if (matched) {
      setSelectedBeneficiaryId(matched.id);
      setVerifiedName(matched.name);
      setBeneficiaryName(matched.name);
    } else {
      setSelectedBeneficiaryId('');
      if (isValidUpiOrMobile(trimmed)) {
        setVerifiedName(
          /^\d{10}$/.test(trimmed) ? `Mobile User (${trimmed.slice(-4)})` : 'Verified UPI Payee'
        );
      } else {
        setVerifiedName('');
      }
    }
    setLastReceipt(null);
  };

  const handleProceed = () => {
    setLastReceipt(null);
    setPinError('');
    setFocusPinSignal((prev) => prev + 1);
  };

  const handleAuthorize = () => {
    const filledPin = pinDigits.join('');
    const validPayee =
      mode === 'upi'
        ? isValidUpiOrMobile(payeeInput)
        : beneficiaryName.trim().length >= 2 &&
          bankAccountNumber.length >= 9 &&
          isValidIfsc(ifscCode);

    if (!validPayee) {
      setPinError('Complete valid payee details before authorizing.');
      return;
    }
    if (amount <= 0 || amount > debitAccount.balance) {
      setPinError('Check transfer amount and available account balance.');
      return;
    }
    if (amount > debitAccount.dailyLimit) {
      setPinError(`Exceeds ₹${formatINR(debitAccount.dailyLimit, false)} daily limit.`);
      return;
    }
    if (filledPin.length < 4) {
      setPinError('Enter your 4-digit UPI PIN (demo: any 4 digits).');
      setFocusPinSignal((prev) => prev + 1);
      return;
    }

    setPinError('');
    setIsProcessing(true);

    window.setTimeout(() => {
      const targetName = mode === 'upi' ? verifiedName || 'UPI Payee' : beneficiaryName.trim();
      const targetDetail =
        mode === 'upi' ? payeeInput.trim() : `${bankAccountNumber} (${ifscCode})`;
      const modeLabel = debitAccount.isWallet
        ? 'Bharat PPI Wallet Instant'
        : mode === 'upi'
        ? 'UPI 2.0 Instant IMPS'
        : bankRail === 'IMPS'
        ? 'IMPS Instant Bank Transfer'
        : 'NEFT Bank Transfer';

      const utr = generateUTR();
      const dateLabel = getCurrentTimeLabel();
      const accountLabel = debitAccount.isWallet
        ? 'Commerce Wallet'
        : `${debitAccount.name} ${debitAccount.mask}`;

      const newTxn: TransactionRecord = {
        id: `txn-${Date.now()}`,
        utr,
        title: `Transfer to ${targetName}`,
        counterparty: targetDetail,
        accountId: debitAccount.id,
        accountLabel,
        type: 'debit',
        category: 'Transfer',
        modeLabel,
        amount,
        note: remarks.trim() || 'Transfer',
        dateLabel,
        status: 'Success',
      };

      const newRow: HistoryTableRow = {
        id: `h-${Date.now()}`,
        date: 'Just now',
        time: 'Live',
        monthKey: 'oct-2024',
        initials: getInitials(targetName),
        avatarTone: 'blue',
        title: `UPI to ${targetName}`,
        subtitle: `${targetDetail} • UTR: ${utr}`,
        typeLabel: 'UPI Transfer',
        typeTone: 'slate',
        direction: 'debit',
        amount,
        status: 'Success',
        utr,
        accountLabel,
        modeLabel,
        note: remarks.trim() || 'Transfer',
        hasPdf: true,
      };

      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === debitAccount.id
            ? { ...acc, balance: Number((acc.balance - amount).toFixed(2)) }
            : acc
        )
      );
      setTransactions((prev) => [newTxn, ...prev]);
      setHistoryRows((prev) => [newRow, ...prev]);
      setTotalSpent((prev) => Number((prev + amount).toFixed(2)));
      setLastReceipt(newTxn);
      setPinDigits(['', '', '', '']);
      setIsProcessing(false);
      pushNotification(
        `Debited ₹${formatINR(amount)}`,
        `Sent to ${targetName} via ${debitAccount.shortName} (UTR: ${utr}).`,
        'green'
      );
      showToast(`₹${formatINR(amount)} paid to ${targetName}!`, 'success');
    }, 900);
  };

  const handleCancelAuth = () => {
    setPinDigits(['', '', '', '']);
    setPinError('');
    setLastReceipt(null);
    setAmount(2500);
    setRemarks('Monthly Rent / Utilities');
    setSelectedAccountId('hdfc');
    showToast('Transfer authorization reset.', 'info');
  };

  const handleAddMoneyConfirm = (sourceId: AccountId, loadAmt: number) => {
    const source = accounts.find((a) => a.id === sourceId) ?? accounts[0];
    const utr = generateUTR();
    const dateLabel = getCurrentTimeLabel();
    const newTxn: TransactionRecord = {
      id: `txn-${Date.now()}`,
      utr,
      title: 'Commerce Wallet Top-Up',
      counterparty: `From ${source.shortName}`,
      accountId: 'wallet',
      accountLabel: 'Commerce Wallet',
      type: 'credit',
      category: 'Wallet',
      modeLabel: 'UPI Self Transfer',
      amount: loadAmt,
      note: `Wallet reload from ${source.name}`,
      dateLabel,
      status: 'Success',
    };

    const newRow: HistoryTableRow = {
      id: `h-${Date.now()}`,
      date: 'Just now',
      time: 'Live',
      monthKey: 'oct-2024',
      initials: 'CW',
      avatarTone: 'green',
      title: 'Commerce Wallet Top-Up',
      subtitle: `From ${source.shortName} • UTR: ${utr}`,
      typeLabel: 'Cashback Refund',
      typeTone: 'green',
      direction: 'credit',
      amount: loadAmt,
      status: 'Success',
      utr,
      accountLabel: 'Commerce Wallet',
      modeLabel: 'UPI Self Transfer',
      note: `Wallet reload from ${source.name}`,
      hasPdf: true,
    };

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === sourceId) return { ...acc, balance: Number((acc.balance - loadAmt).toFixed(2)) };
        if (acc.id === 'wallet') return { ...acc, balance: Number((acc.balance + loadAmt).toFixed(2)) };
        return acc;
      })
    );
    setTransactions((prev) => [newTxn, ...prev]);
    setHistoryRows((prev) => [newRow, ...prev]);
    setTotalReceived((prev) => Number((prev + loadAmt).toFixed(2)));
    setActiveModal({ type: 'none' });
    pushNotification(
      'Wallet Reloaded',
      `₹${formatINR(loadAmt)} transferred from ${source.shortName} to Commerce Wallet.`,
      'blue'
    );
    showToast(`₹${formatINR(loadAmt)} added to Commerce Wallet.`, 'success');
  };

  const handleSendToBankConfirm = (destId: AccountId, transferAmt: number) => {
    const dest = accounts.find((a) => a.id === destId) ?? accounts[0];
    const utr = generateUTR();
    const newTxn: TransactionRecord = {
      id: `txn-${Date.now()}`,
      utr,
      title: `Wallet to ${dest.shortName}`,
      counterparty: `${dest.name} ${dest.mask}`,
      accountId: 'wallet',
      accountLabel: 'Commerce Wallet',
      type: 'debit',
      category: 'Wallet',
      modeLabel: 'IMPS Self Settlement',
      amount: transferAmt,
      note: 'Wallet to bank transfer',
      dateLabel: getCurrentTimeLabel(),
      status: 'Success',
    };

    const newRow: HistoryTableRow = {
      id: `h-${Date.now()}`,
      date: 'Just now',
      time: 'Live',
      monthKey: 'oct-2024',
      initials: getInitials(dest.shortName),
      avatarTone: 'indigo',
      title: `Wallet to ${dest.shortName}`,
      subtitle: `${dest.name} ${dest.mask} • UTR: ${utr}`,
      typeLabel: 'UPI Transfer',
      typeTone: 'slate',
      direction: 'debit',
      amount: transferAmt,
      status: 'Success',
      utr,
      accountLabel: 'Commerce Wallet',
      modeLabel: 'IMPS Self Settlement',
      note: 'Wallet to bank transfer',
      hasPdf: true,
    };

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === 'wallet')
          return { ...acc, balance: Number((acc.balance - transferAmt).toFixed(2)) };
        if (acc.id === destId)
          return { ...acc, balance: Number((acc.balance + transferAmt).toFixed(2)) };
        return acc;
      })
    );
    setTransactions((prev) => [newTxn, ...prev]);
    setHistoryRows((prev) => [newRow, ...prev]);
    setActiveModal({ type: 'none' });
    pushNotification(
      'Wallet Settlement Complete',
      `₹${formatINR(transferAmt)} moved to ${dest.name} ${dest.mask}.`,
      'green'
    );
    showToast(`₹${formatINR(transferAmt)} sent to ${dest.shortName}.`, 'success');
  };

  const handlePayBill = (billId: string, sourceId: AccountId) => {
    const bill = bills.find((b) => b.id === billId);
    const source = accounts.find((a) => a.id === sourceId);
    if (!bill || !source || bill.paid) return;

    if (bill.amount > source.balance) {
      showToast(`Insufficient balance in ${source.shortName} for this bill.`, 'error');
      return;
    }

    const utr = generateUTR();
    const accountLabel = source.isWallet ? 'Commerce Wallet' : `${source.name} ${source.mask}`;
    const newTxn: TransactionRecord = {
      id: `txn-${Date.now()}`,
      utr,
      title: bill.provider,
      counterparty: bill.consumerNo,
      accountId: source.id,
      accountLabel,
      type: 'debit',
      category: 'Bill',
      modeLabel: 'Bharat BillPay',
      amount: bill.amount,
      note: `${bill.category} bill payment`,
      dateLabel: getCurrentTimeLabel(),
      status: 'Success',
    };

    const newRow: HistoryTableRow = {
      id: `h-${Date.now()}`,
      date: 'Just now',
      time: 'Live',
      monthKey: 'oct-2024',
      initials: getInitials(bill.category),
      avatarTone: 'amber',
      title: bill.provider,
      subtitle: `Consumer ID: ${bill.consumerNo} • UTR: ${utr}`,
      typeLabel: bill.category === 'Mobile Postpaid' ? 'Mobile Recharge' : 'Utility Bill',
      typeTone: 'slate',
      direction: 'debit',
      amount: bill.amount,
      status: 'Success',
      utr,
      accountLabel,
      modeLabel: 'Bharat BillPay',
      note: `${bill.category} bill payment`,
      hasPdf: true,
    };

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === sourceId ? { ...acc, balance: Number((acc.balance - bill.amount).toFixed(2)) } : acc
      )
    );
    setBills((prev) => prev.map((b) => (b.id === billId ? { ...b, paid: true } : b)));
    setTransactions((prev) => [newTxn, ...prev]);
    setHistoryRows((prev) => [newRow, ...prev]);
    setTotalSpent((prev) => Number((prev + bill.amount).toFixed(2)));
    pushNotification('Bill Paid', `${bill.provider} (₹${formatINR(bill.amount)}) settled.`, 'green');
    showToast(`${bill.provider} paid successfully!`, 'success');
  };

  const handlePayUtilityFromStrip = ({
    biller,
    consumerId,
    amount: billAmt,
  }: {
    biller: UtilityBillerOption;
    consumerId: string;
    amount: number;
  }) => {
    if (billAmt > walletAcc.balance) {
      showToast('Insufficient Commerce Wallet balance for this bill.', 'error');
      return;
    }
    const utr = generateUTR();
    const dateLabel = getCurrentTimeLabel();
    const newTxn: TransactionRecord = {
      id: `txn-${Date.now()}`,
      utr,
      title: biller.provider,
      counterparty: consumerId,
      accountId: 'wallet',
      accountLabel: 'Commerce Wallet',
      type: 'debit',
      category: 'Bill',
      modeLabel: 'Bharat BillPay (BBPS)',
      amount: billAmt,
      note: `${biller.label} bill payment`,
      dateLabel,
      status: 'Success',
    };

    const newRow: HistoryTableRow = {
      id: `h-${Date.now()}`,
      date: 'Just now',
      time: 'Live',
      monthKey: 'oct-2024',
      initials: getInitials(biller.label),
      avatarTone: 'amber',
      title: biller.provider,
      subtitle: `Consumer ID: ${consumerId} • UTR: ${utr}`,
      typeLabel:
        biller.id === 'mobile'
          ? 'Mobile Recharge'
          : biller.id === 'fastag'
          ? 'Toll & Transit'
          : 'Utility Bill',
      typeTone: 'slate',
      direction: 'debit',
      amount: billAmt,
      status: 'Success',
      utr,
      accountLabel: 'Commerce Wallet',
      modeLabel: 'Bharat BillPay (BBPS)',
      note: `${biller.label} bill payment`,
      hasPdf: true,
    };

    const reward = Math.max(10, Math.round(billAmt * 0.01));
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === 'wallet'
          ? { ...acc, balance: Number((acc.balance - billAmt).toFixed(2)) }
          : acc
      )
    );
    setTransactions((prev) => [newTxn, ...prev]);
    setHistoryRows((prev) => [newRow, ...prev]);
    setTotalSpent((prev) => Number((prev + billAmt).toFixed(2)));
    setCashbackEarned((prev) => Number((prev + reward).toFixed(2)));
    pushNotification(
      'BBPS Receipt Generated',
      `${biller.provider} of ₹${formatINR(billAmt)} paid (+₹${reward} reward).`,
      'green'
    );
    showToast(`${biller.provider} paid! Earned ₹${reward} reward.`, 'success');
  };

  const handleDownloadReceipt = (txn: TransactionRecord) => {
    const content = [
      'BHARAT COMMERCE & PAY — PAYMENTS & TRANSFERS RECEIPT',
      '----------------------------------------------------',
      `Status       : ${txn.status}`,
      `Type         : ${txn.type.toUpperCase()}`,
      `Title        : ${txn.title}`,
      `Counterparty : ${txn.counterparty}`,
      `Amount       : INR ${formatINR(txn.amount)}`,
      `Account      : ${txn.accountLabel}`,
      `Mode         : ${txn.modeLabel}`,
      `UTR Ref No.  : ${txn.utr}`,
      `Note         : ${txn.note}`,
      `Timestamp    : ${txn.dateLabel}`,
      '----------------------------------------------------',
      '256-Bit SSL Encrypted • NPCI Certified UPI 2.0',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BCP-Receipt-${txn.utr}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Receipt saved: BCP-Receipt-${txn.utr}.txt`, 'info');
  };

  const handleDownloadHistoryRowReceipt = (row: HistoryTableRow) => {
    handleDownloadReceipt(mapRowToTransaction(row));
  };

  const handleDownloadCsv = (rowsToExport: HistoryTableRow[]) => {
    const header = ['Date', 'Time', 'Title', 'Type', 'Direction', 'Amount INR', 'Status', 'UTR'];
    const lines = rowsToExport.map((r) =>
      [
        `"${r.date}"`,
        `"${r.time}"`,
        `"${r.title.replace(/"/g, '""')}"`,
        `"${r.typeLabel}"`,
        r.direction,
        r.amount.toFixed(2),
        r.status,
        r.utr,
      ].join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Bharat-Commerce-Pay-Statement.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded Bharat-Commerce-Pay-Statement.csv', 'info');
  };

  const payeeDetail =
    mode === 'upi' ? payeeInput : `${bankAccountNumber || '—'} (${ifscCode || 'IFSC'})`;

  const pinVerifyAccount =
    activeModal.type === 'pin-verify'
      ? accounts.find((a) => a.id === activeModal.accountId) ?? accounts[1]
      : null;

  return (
    <div className="pt-page" ref={pageRef}>
      <PaymentsAndTransfersHeader
        activeView={activeView}
        onViewChange={handleViewChange}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        walletBalance={walletAcc.balance}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        beneficiaries={RECENT_BENEFICIARIES}
        accounts={accounts}
        bills={bills}
        transactions={transactions}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onSelectSearchBeneficiary={handleSelectBeneficiary}
        onOpenAddMoney={() => setActiveModal({ type: 'add-money' })}
        onFocusAccount={handleFocusAccountFromSearch}
        onCopyText={handleCopyText}
        onShowToast={showToast}
      />

      <main className="pt-container">
        <PaymentsAndTransfersWelcomeBanner
          consolidatedBalance={consolidatedBalance}
          isRefreshing={isRefreshing}
          onRefresh={handleRefreshAll}
        />

        {(activeView === 'transfers' || activeView === 'balances') && (
          <PaymentsAndTransfersBankCards
            accounts={accounts}
            hiddenMap={hiddenMap}
            selectedAccountId={selectedAccountId}
            autoTopupEnabled={autoTopupEnabled}
            autoTopupThreshold={autoTopupThreshold}
            refreshingAccountId={refreshingAccountId}
            onSelectAccount={handleSelectAccount}
            onToggleVisibility={handleToggleVisibility}
            onFetchLiveBalance={handleFetchSingleBalance}
            onAddMoneyClick={() => setActiveModal({ type: 'add-money' })}
            onSendToBankClick={() => setActiveModal({ type: 'send-to-bank' })}
            onOpenAutoTopup={() => setActiveModal({ type: 'auto-topup' })}
            onCopyText={handleCopyText}
          />
        )}

        {activeView === 'transfers' && (
          <>
            <div className="pt-workspace" ref={transferSectionRef}>
              <PaymentsAndTransfersFormCard
                mode={mode}
                onModeChange={(nextMode) => {
                  setMode(nextMode);
                  setLastReceipt(null);
                }}
                bankRail={bankRail}
                onBankRailChange={setBankRail}
                beneficiaries={RECENT_BENEFICIARIES}
                selectedBeneficiaryId={selectedBeneficiaryId}
                onSelectBeneficiary={handleSelectBeneficiary}
                payeeInput={payeeInput}
                onPayeeInputChange={handlePayeeInputChange}
                beneficiaryName={beneficiaryName}
                onBeneficiaryNameChange={(val) => {
                  setBeneficiaryName(val);
                  setVerifiedName(val);
                  setLastReceipt(null);
                }}
                bankAccountNumber={bankAccountNumber}
                onBankAccountNumberChange={(val) => {
                  setBankAccountNumber(val);
                  setLastReceipt(null);
                }}
                ifscCode={ifscCode}
                onIfscCodeChange={(val) => {
                  setIfscCode(val);
                  setLastReceipt(null);
                }}
                verifiedName={mode === 'upi' ? verifiedName : beneficiaryName}
                amount={amount}
                onAmountChange={(val) => {
                  setAmount(val);
                  setLastReceipt(null);
                }}
                remarks={remarks}
                onRemarksChange={setRemarks}
                accounts={accounts}
                hiddenMap={hiddenMap}
                selectedAccountId={selectedAccountId}
                onAccountChange={handleSelectAccount}
                onProceed={handleProceed}
              />

              <PaymentsAndTransfersAuthCard
                mode={mode}
                bankRail={bankRail}
                amount={amount}
                payeeName={mode === 'upi' ? verifiedName || 'Payee' : beneficiaryName || 'Payee'}
                payeeDetail={payeeDetail}
                debitAccount={debitAccount}
                remarks={remarks}
                pinDigits={pinDigits}
                onPinChange={(idx, val) => {
                  setPinDigits((prev) => {
                    const next = [...prev];
                    next[idx] = val;
                    return next;
                  });
                  if (pinError) setPinError('');
                }}
                onPinPaste={(nextDigits) => {
                  setPinDigits(nextDigits);
                  if (pinError) setPinError('');
                }}
                onCancel={handleCancelAuth}
                onAuthorize={handleAuthorize}
                isProcessing={isProcessing}
                lastReceipt={lastReceipt}
                pinError={pinError}
                focusPinSignal={focusPinSignal}
                onDownloadReceipt={handleDownloadReceipt}
                onCopyText={handleCopyText}
                onMakeAnother={() => {
                  setLastReceipt(null);
                  setPinDigits(['', '', '', '']);
                }}
              />
            </div>

            <PaymentsAndTransfersBillsStrip
              onPayUtility={handlePayUtilityFromStrip}
              onViewAllBillers={() => handleViewChange('bills')}
            />

            <div className="pt-section">
              <PaymentsAndTransfersHistorySection
                rows={historyRows}
                totalSpent={totalSpent}
                totalReceived={totalReceived}
                cashbackEarned={cashbackEarned}
                onViewDetails={(row) =>
                  setActiveModal({ type: 'receipt', txn: mapRowToTransaction(row) })
                }
                onDownloadPdfReceipt={handleDownloadHistoryRowReceipt}
                onDownloadCsv={handleDownloadCsv}
              />
            </div>
          </>
        )}

        {activeView === 'dashboard' && (
          <div className="pt-section">
            <PaymentsAndTransfersDashboardView
              accounts={accounts}
              bills={bills}
              transactions={transactions}
              onNavigate={handleViewChange}
              onOpenAddMoney={() => setActiveModal({ type: 'add-money' })}
              onViewReceipt={(txn) => setActiveModal({ type: 'receipt', txn })}
            />
          </div>
        )}

        {activeView === 'balances' && (
          <div className="pt-section">
            <div className="pt-panel pt-balances-summary-card">
              <div className="pt-balances-summary-head">
                <div>
                  <h2 className="pt-panel-title">Linked Account Controls</h2>
                  <p className="pt-panel-sub">
                    Click any card above to make it your active debit account, click an IFSC or UPI
                    ID to copy it, or reveal PIN-protected balances below.
                  </p>
                </div>

                <div className="pt-balances-actions">
                  <button
                    type="button"
                    className="pt-btn-secondary"
                    disabled={isRefreshing}
                    onClick={handleRefreshAll}
                  >
                    {isRefreshing ? 'Syncing...' : 'Sync All Balances'}
                  </button>
                  <button
                    type="button"
                    className="pt-btn-secondary"
                    onClick={handleToggleExtraBanks}
                  >
                    {hiddenExtraCount > 0 ? 'Show All (Demo)' : 'Hide SBI & ICICI'}
                  </button>
                  <button
                    type="button"
                    className="pt-btn-navy pt-balances-transfer-btn"
                    onClick={handleJumpToTransfer}
                  >
                    Pay from {debitAccount.shortName} →
                  </button>
                </div>
              </div>

              <div className="pt-stats-grid">
                <div className="pt-stat-card">
                  <span className="pt-stat-label">Revealed Total Balance</span>
                  <strong className="pt-stat-val">₹{formatINR(revealedTotal)}</strong>
                </div>
                <div className="pt-stat-card">
                  <span className="pt-stat-label">Selected Debit Account</span>
                  <strong className="pt-stat-val pt-stat-val-sm">
                    {debitAccount.name} {debitAccount.isWallet ? '' : debitAccount.mask}
                  </strong>
                </div>
                <div className="pt-stat-card">
                  <span className="pt-stat-label">PIN-Protected Accounts</span>
                  <strong className="pt-stat-val">
                    {hiddenExtraCount} of 2 Hidden
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'bills' && (
          <div className="pt-section">
            <PaymentsAndTransfersBillsView
              bills={bills}
              accounts={accounts}
              onPayBill={handlePayBill}
            />
          </div>
        )}

        {activeView === 'history' && (
          <div className="pt-section">
            <PaymentsAndTransfersHistoryView
              transactions={transactions}
              accounts={accounts}
              onViewReceipt={(txn) => setActiveModal({ type: 'receipt', txn })}
              onDownloadReceipt={handleDownloadReceipt}
            />
          </div>
        )}
      </main>

      <PaymentsAndTransfersFooterStrip
        onShowInfo={(msg) => showToast(msg, 'info')}
      />

      {activeModal.type === 'add-money' && (
        <AddMoneyModal
          accounts={accounts}
          onClose={() => setActiveModal({ type: 'none' })}
          onConfirm={handleAddMoneyConfirm}
        />
      )}

      {activeModal.type === 'send-to-bank' && (
        <SendToBankModal
          accounts={accounts}
          walletBalance={walletAcc.balance}
          onClose={() => setActiveModal({ type: 'none' })}
          onConfirm={handleSendToBankConfirm}
        />
      )}

      {activeModal.type === 'pin-verify' && pinVerifyAccount && (
        <PinVerifyModal
          account={pinVerifyAccount}
          onClose={() => setActiveModal({ type: 'none' })}
          onVerified={(id) => {
            setHiddenMap((prev) => ({ ...prev, [id]: false }));
            setActiveModal({ type: 'none' });
            showToast(
              `${pinVerifyAccount.shortName} balance verified: ₹${formatINR(pinVerifyAccount.balance)}`,
              'success'
            );
          }}
        />
      )}

      {activeModal.type === 'auto-topup' && (
        <AutoTopupModal
          enabled={autoTopupEnabled}
          threshold={autoTopupThreshold}
          onClose={() => setActiveModal({ type: 'none' })}
          onSave={(enabled, threshold) => {
            setAutoTopupEnabled(enabled);
            setAutoTopupThreshold(threshold);
            setActiveModal({ type: 'none' });
            showToast(
              enabled
                ? `Auto-Topup enabled @ ₹${formatINR(threshold, false)}.`
                : 'Auto-Topup paused.',
              'info'
            );
          }}
        />
      )}

      {activeModal.type === 'receipt' && (
        <ReceiptModal
          txn={activeModal.txn}
          onClose={() => setActiveModal({ type: 'none' })}
          onDownload={handleDownloadReceipt}
          onCopyText={handleCopyText}
        />
      )}

      {toast && (
        <div className={`pt-toast pt-tone-${toast.tone}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}
