export type MainViewKey = 'dashboard' | 'transfers' | 'balances' | 'bills' | 'history';

export type TransferMode = 'upi' | 'bank';

export type BankRail = 'IMPS' | 'NEFT';

export type AccountId = 'hdfc' | 'sbi' | 'icici' | 'wallet';

export type ValidationState = 'idle' | 'valid' | 'invalid' | 'incomplete';

export type ValidationKind =
  | 'mobile'
  | 'upi'
  | 'utr'
  | 'account'
  | 'text'
  | 'pincode'
  | 'amount'
  | 'consumer';

export interface ValidationResult {
  state: ValidationState;
  message: string;
  kind?: ValidationKind;
}

export interface BankAccount {
  id: AccountId;
  badge: string;
  badgeTone: 'blue' | 'slate' | 'amber';
  logoText: string;
  logoStyle: 'hdfc' | 'sbi' | 'icici' | 'wallet';
  name: string;
  shortName: string;
  mask: string;
  balanceLabel: string;
  balance: number;
  dailyLimit: number;
  defaultHidden: boolean;
  ifsc?: string;
  upiId?: string;
  branch?: string;
  metaRows: Array<{
    label: string;
    value: string;
    mono?: boolean;
    green?: boolean;
    copyValue?: string;
    isAutoTopup?: boolean;
  }>;
  actionLabel: string;
  isWallet?: boolean;
  isPrimary?: boolean;
}

export interface Beneficiary {
  id: string;
  initials: string;
  name: string;
  upiId: string;
  shortLabel: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
}

export interface LocationOption {
  pincode: string;
  city: string;
}

export interface TransactionRecord {
  id: string;
  utr: string;
  title: string;
  counterparty: string;
  accountId: AccountId;
  accountLabel: string;
  type: 'debit' | 'credit';
  category: 'Transfer' | 'Wallet' | 'Bill' | 'Bank';
  modeLabel: string;
  amount: number;
  note: string;
  dateLabel: string;
  status: 'Success' | 'Pending' | 'Processing';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  tone: 'green' | 'blue' | 'amber';
}

export interface BillItem {
  id: string;
  category: string;
  provider: string;
  consumerNo: string;
  dueLabel: string;
  amount: number;
  paid: boolean;
}

export interface UtilityBillerOption {
  id: string;
  label: string;
  subtitle: string;
  provider: string;
  defaultConsumer: string;
  defaultAmount: number;
}

export interface HistoryTableRow {
  id: string;
  date: string;
  time: string;
  monthKey: 'oct-2024' | 'sep-2024' | 'all';
  initials: string;
  avatarTone: 'blue' | 'amber' | 'indigo' | 'green' | 'peach';
  title: string;
  subtitle: string;
  typeLabel: string;
  typeTone: 'slate' | 'green';
  direction: 'debit' | 'credit';
  amount: number;
  status: 'Success' | 'Processing';
  utr: string;
  accountLabel: string;
  modeLabel: string;
  note: string;
  hasPdf: boolean;
}

export const UTILITY_BILLER_OPTIONS: UtilityBillerOption[] = [
  {
    id: 'electricity',
    label: 'Electricity',
    subtitle: 'BESCOM, Adani',
    provider: 'BESCOM Electricity',
    defaultConsumer: '8492019482',
    defaultAmount: 1240,
  },
  {
    id: 'mobile',
    label: 'Mobile Postpaid',
    subtitle: 'Jio, Airtel, Vi',
    provider: 'Jio 5G Postpaid',
    defaultConsumer: '9845012345',
    defaultAmount: 749,
  },
  {
    id: 'broadband',
    label: 'Broadband',
    subtitle: 'ACT, Fiber, Tata',
    provider: 'ACT Fibernet',
    defaultConsumer: 'ACT-778120',
    defaultAmount: 1179,
  },
  {
    id: 'water',
    label: 'Water Bill',
    subtitle: 'Municipal Boards',
    provider: 'BWSSB Water Board',
    defaultConsumer: 'BW-33902114',
    defaultAmount: 460,
  },
  {
    id: 'dth',
    label: 'DTH Cable',
    subtitle: 'Tata Play, Dish',
    provider: 'Tata Play DTH',
    defaultConsumer: 'TP-9920141',
    defaultAmount: 399,
  },
  {
    id: 'lpg',
    label: 'LPG Cylinder',
    subtitle: 'HP, Indane, Bharat',
    provider: 'HP Gas Refill',
    defaultConsumer: 'HP-5510293',
    defaultAmount: 903,
  },
  {
    id: 'fastag',
    label: 'FASTag',
    subtitle: 'NHAI Tollway',
    provider: 'NHAI Tollway FASTag',
    defaultConsumer: 'KA-01-MJ-9921',
    defaultAmount: 500,
  },
];

export const INITIAL_HISTORY_ROWS: HistoryTableRow[] = [
  // ---------- October 2024 — Page 1 ----------
  {
    id: 'h-1',
    date: '28 Oct 2024',
    time: '02:45 PM',
    monthKey: 'oct-2024',
    initials: 'AK',
    avatarTone: 'blue',
    title: 'UPI to Amit Kumar',
    subtitle: 'amit@upi • UTR: 429810482910',
    typeLabel: 'UPI Transfer',
    typeTone: 'slate',
    direction: 'debit',
    amount: 2500,
    status: 'Success',
    utr: '429810482910',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'UPI 2.0 Instant IMPS',
    note: 'Monthly Rent / Utilities',
    hasPdf: true,
  },
  {
    id: 'h-2',
    date: '25 Oct 2024',
    time: '11:15 AM',
    monthKey: 'oct-2024',
    initials: 'EB',
    avatarTone: 'amber',
    title: 'Electricity Bill BESCOM',
    subtitle: 'Consumer ID: 8492019482',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 1240,
    status: 'Success',
    utr: '429510023811',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'Electricity utility settlement',
    hasPdf: true,
  },
  {
    id: 'h-3',
    date: '22 Oct 2024',
    time: '06:40 PM',
    monthKey: 'oct-2024',
    initials: 'MR',
    avatarTone: 'indigo',
    title: 'Jio 5G Prepaid Recharge',
    subtitle: 'Mob: +91 98450 12345 (84 Days)',
    typeLabel: 'Mobile Recharge',
    typeTone: 'slate',
    direction: 'debit',
    amount: 749,
    status: 'Success',
    utr: '429200491722',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'BBPS Instant Recharge',
    note: '84-day unlimited pack',
    hasPdf: true,
  },
  {
    id: 'h-4',
    date: '19 Oct 2024',
    time: '09:10 AM',
    monthKey: 'oct-2024',
    initials: 'CR',
    avatarTone: 'green',
    title: 'Refund from Bharat Kart',
    subtitle: 'Order #BK-94829 • Wallet Credit',
    typeLabel: 'Cashback Refund',
    typeTone: 'green',
    direction: 'credit',
    amount: 450,
    status: 'Success',
    utr: '428911004521',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Merchant Refund',
    note: 'Order #BK-94829 refund',
    hasPdf: true,
  },
  {
    id: 'h-5',
    date: '18 Oct 2024',
    time: '04:20 PM',
    monthKey: 'oct-2024',
    initials: 'FT',
    avatarTone: 'peach',
    title: 'NHAI Tollway FASTag',
    subtitle: 'KA-01-MJ-9921 • Electronic City Toll',
    typeLabel: 'Toll & Transit',
    typeTone: 'slate',
    direction: 'debit',
    amount: 120,
    status: 'Processing',
    utr: '428801992310',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'NETC FASTag',
    note: 'Electronic City Toll',
    hasPdf: false,
  },
  // ---------- October 2024 — Page 2 ----------
  {
    id: 'h-6',
    date: '16 Oct 2024',
    time: '07:55 PM',
    monthKey: 'oct-2024',
    initials: 'AF',
    avatarTone: 'amber',
    title: 'ACT Fibernet Broadband',
    subtitle: 'Account: ACT-778120 • 300 Mbps',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 1179,
    status: 'Success',
    utr: '428612440915',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'Monthly fiber broadband bill',
    hasPdf: true,
  },
  {
    id: 'h-7',
    date: '14 Oct 2024',
    time: '01:30 PM',
    monthKey: 'oct-2024',
    initials: 'PS',
    avatarTone: 'blue',
    title: 'UPI to Pooja Sharma',
    subtitle: 'pooja@okicici • UTR: 428408771203',
    typeLabel: 'UPI Transfer',
    typeTone: 'slate',
    direction: 'debit',
    amount: 3200,
    status: 'Success',
    utr: '428408771203',
    accountLabel: 'ICICI Bank •••• 1530',
    modeLabel: 'UPI 2.0 Instant IMPS',
    note: 'Weekend dinner split',
    hasPdf: true,
  },
  {
    id: 'h-8',
    date: '12 Oct 2024',
    time: '10:05 AM',
    monthKey: 'oct-2024',
    initials: 'HG',
    avatarTone: 'amber',
    title: 'HP Gas LPG Cylinder Refill',
    subtitle: 'Consumer ID: HP-5510293',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 903,
    status: 'Success',
    utr: '428209118422',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'Domestic 14.2 kg refill',
    hasPdf: true,
  },
  {
    id: 'h-9',
    date: '10 Oct 2024',
    time: '05:22 PM',
    monthKey: 'oct-2024',
    initials: 'AP',
    avatarTone: 'indigo',
    title: 'Airtel Postpaid Family Plan',
    subtitle: 'Mob: +91 98450 55410',
    typeLabel: 'Mobile Recharge',
    typeTone: 'slate',
    direction: 'debit',
    amount: 999,
    status: 'Success',
    utr: '428015330901',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'BBPS Auto-Pay',
    note: 'Monthly postpaid bill',
    hasPdf: true,
  },
  {
    id: 'h-10',
    date: '08 Oct 2024',
    time: '12:18 PM',
    monthKey: 'oct-2024',
    initials: 'CB',
    avatarTone: 'green',
    title: 'Cashback — Utility Bill Offer',
    subtitle: 'BBPS Reward • Wallet Credit',
    typeLabel: 'Cashback Refund',
    typeTone: 'green',
    direction: 'credit',
    amount: 150,
    status: 'Success',
    utr: '427811904412',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Promotional Cashback',
    note: 'Electricity & gas offer reward',
    hasPdf: true,
  },
  // ---------- October 2024 — Page 3 ----------
  {
    id: 'h-11',
    date: '07 Oct 2024',
    time: '08:40 AM',
    monthKey: 'oct-2024',
    initials: 'BW',
    avatarTone: 'amber',
    title: 'BWSSB Water Board',
    subtitle: 'RR No: BW-33902114',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 460,
    status: 'Success',
    utr: '427704556129',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'Monthly water charges',
    hasPdf: true,
  },
  {
    id: 'h-12',
    date: '05 Oct 2024',
    time: '03:15 PM',
    monthKey: 'oct-2024',
    initials: 'PV',
    avatarTone: 'blue',
    title: 'UPI to Priya Verma',
    subtitle: 'priya@ybl • UTR: 427502883104',
    typeLabel: 'UPI Transfer',
    typeTone: 'slate',
    direction: 'debit',
    amount: 1800,
    status: 'Success',
    utr: '427502883104',
    accountLabel: 'SBI •••• 8291',
    modeLabel: 'UPI 2.0 Instant IMPS',
    note: 'Society maintenance share',
    hasPdf: true,
  },
  {
    id: 'h-13',
    date: '04 Oct 2024',
    time: '06:50 PM',
    monthKey: 'oct-2024',
    initials: 'FT',
    avatarTone: 'peach',
    title: 'NICE Road Toll FASTag',
    subtitle: 'KA-01-MJ-9921 • Hosur Road Plaza',
    typeLabel: 'Toll & Transit',
    typeTone: 'slate',
    direction: 'debit',
    amount: 185,
    status: 'Success',
    utr: '427409661522',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'NETC FASTag',
    note: 'Round-trip toll deduction',
    hasPdf: true,
  },
  {
    id: 'h-14',
    date: '02 Oct 2024',
    time: '11:42 AM',
    monthKey: 'oct-2024',
    initials: 'TP',
    avatarTone: 'amber',
    title: 'Tata Play DTH Recharge',
    subtitle: 'Subscriber ID: TP-9920141',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 399,
    status: 'Success',
    utr: '427201334788',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'HD sports monthly pack',
    hasPdf: true,
  },
  {
    id: 'h-15',
    date: '01 Oct 2024',
    time: '09:00 AM',
    monthKey: 'oct-2024',
    initials: 'RE',
    avatarTone: 'blue',
    title: 'UPI to Rajeshwari Enterprises',
    subtitle: 'rajeshwari@icici • UTR: 427100192837',
    typeLabel: 'UPI Transfer',
    typeTone: 'slate',
    direction: 'debit',
    amount: 4500,
    status: 'Processing',
    utr: '427100192837',
    accountLabel: 'ICICI Bank •••• 1530',
    modeLabel: 'UPI Merchant Settlement',
    note: 'Home appliance servicing',
    hasPdf: false,
  },
  // ---------- September 2024 — Previous Month ----------
  {
    id: 'h-16',
    date: '28 Sep 2024',
    time: '04:12 PM',
    monthKey: 'sep-2024',
    initials: 'KR',
    avatarTone: 'blue',
    title: 'UPI to Karthik Rao',
    subtitle: 'karthik.r@okaxis • UTR: 426811220394',
    typeLabel: 'UPI Transfer',
    typeTone: 'slate',
    direction: 'debit',
    amount: 1500,
    status: 'Success',
    utr: '426811220394',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'UPI 2.0 Instant IMPS',
    note: 'Car pooling split',
    hasPdf: true,
  },
  {
    id: 'h-17',
    date: '24 Sep 2024',
    time: '10:30 AM',
    monthKey: 'sep-2024',
    initials: 'EB',
    avatarTone: 'amber',
    title: 'Electricity Bill BESCOM',
    subtitle: 'Consumer ID: 8492019482',
    typeLabel: 'Utility Bill',
    typeTone: 'slate',
    direction: 'debit',
    amount: 1390,
    status: 'Success',
    utr: '426405998120',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Bharat BillPay (BBPS)',
    note: 'September electricity bill',
    hasPdf: true,
  },
  {
    id: 'h-18',
    date: '18 Sep 2024',
    time: '07:05 PM',
    monthKey: 'sep-2024',
    initials: 'MR',
    avatarTone: 'indigo',
    title: 'Jio 5G Prepaid Recharge',
    subtitle: 'Mob: +91 98450 12345 (84 Days)',
    typeLabel: 'Mobile Recharge',
    typeTone: 'slate',
    direction: 'debit',
    amount: 749,
    status: 'Success',
    utr: '425812440711',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'BBPS Instant Recharge',
    note: 'Previous recharge cycle',
    hasPdf: true,
  },
  {
    id: 'h-19',
    date: '12 Sep 2024',
    time: '02:20 PM',
    monthKey: 'sep-2024',
    initials: 'RB',
    avatarTone: 'green',
    title: 'Cashback — UPI Reward Bonus',
    subtitle: 'Milestone Reward • Wallet Credit',
    typeLabel: 'Cashback Refund',
    typeTone: 'green',
    direction: 'credit',
    amount: 240,
    status: 'Success',
    utr: '425209887133',
    accountLabel: 'Commerce Wallet',
    modeLabel: 'Promotional Cashback',
    note: 'September milestone credit',
    hasPdf: true,
  },
  {
    id: 'h-20',
    date: '06 Sep 2024',
    time: '05:45 PM',
    monthKey: 'sep-2024',
    initials: 'FT',
    avatarTone: 'peach',
    title: 'NHAI Tollway FASTag',
    subtitle: 'KA-01-MJ-9921 • Airport Toll',
    typeLabel: 'Toll & Transit',
    typeTone: 'slate',
    direction: 'debit',
    amount: 250,
    status: 'Success',
    utr: '424603112980',
    accountLabel: 'HDFC Bank •••• 4092',
    modeLabel: 'NETC FASTag',
    note: 'Devanahalli toll deduction',
    hasPdf: true,
  },
];

export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: 'hdfc',
    badge: 'PRIMARY ACCOUNT',
    badgeTone: 'blue',
    logoText: 'HDFC',
    logoStyle: 'hdfc',
    name: 'HDFC Bank',
    shortName: 'HDFC',
    mask: '•••• 4092',
    balanceLabel: 'Available Savings Balance',
    balance: 84230.5,
    dailyLimit: 100000,
    defaultHidden: false,
    ifsc: 'HDFC0000128',
    upiId: 'rajesh@okhdfcbank',
    metaRows: [
      { label: 'IFSC Code:', value: 'HDFC0000128', mono: true, copyValue: 'HDFC0000128' },
      { label: 'UPI ID:', value: 'rajesh@okhdfcbank', copyValue: 'rajesh@okhdfcbank' },
    ],
    actionLabel: 'Fetch Live Balance',
    isPrimary: true,
  },
  {
    id: 'sbi',
    badge: 'SAVINGS',
    badgeTone: 'slate',
    logoText: 'SBI',
    logoStyle: 'sbi',
    name: 'State Bank of India',
    shortName: 'SBI',
    mask: '•••• 8291',
    balanceLabel: 'Available Balance',
    balance: 32410.0,
    dailyLimit: 100000,
    defaultHidden: true,
    ifsc: 'SBIN0004120',
    branch: 'Indiranagar, BLR',
    metaRows: [
      { label: 'IFSC Code:', value: 'SBIN0004120', mono: true, copyValue: 'SBIN0004120' },
      { label: 'Branch:', value: 'Indiranagar, BLR' },
    ],
    actionLabel: 'Check Balance',
  },
  {
    id: 'icici',
    badge: 'SALARY ACCOUNT',
    badgeTone: 'slate',
    logoText: 'ICICI',
    logoStyle: 'icici',
    name: 'ICICI Bank',
    shortName: 'ICICI',
    mask: '•••• 1530',
    balanceLabel: 'Available Balance',
    balance: 54800.0,
    dailyLimit: 100000,
    defaultHidden: true,
    ifsc: 'ICIC0000002',
    metaRows: [
      { label: 'IFSC Code:', value: 'ICIC0000002', mono: true, copyValue: 'ICIC0000002' },
      { label: 'Daily Limit:', value: '₹1,00,000' },
    ],
    actionLabel: 'Check Balance',
  },
  {
    id: 'wallet',
    badge: 'BHARAT PPI WALLET',
    badgeTone: 'amber',
    logoText: 'W',
    logoStyle: 'wallet',
    name: 'Commerce Wallet',
    shortName: 'Wallet',
    mask: 'Instant 1-Click Payments',
    balanceLabel: 'Stored Prepaid Balance',
    balance: 14250.0,
    dailyLimit: 50000,
    defaultHidden: false,
    metaRows: [
      { label: 'Monthly Limit:', value: '₹2,00,000 (Full KYC)' },
      { label: 'Auto-Topup:', value: 'Enabled @ ₹1,000', green: true, isAutoTopup: true },
    ],
    actionLabel: '+ Add Money',
    isWallet: true,
  },
];

export const RECENT_BENEFICIARIES: Beneficiary[] = [
  {
    id: 'amit',
    initials: 'AK',
    name: 'Amit Kumar',
    upiId: 'amit@upi',
    shortLabel: 'Amit Kumar (amit@upi)',
    accountNumber: '50100456982341',
    ifsc: 'HDFC0000240',
    bankName: 'HDFC Bank',
  },
  {
    id: 'pooja',
    initials: 'PS',
    name: 'Pooja Sharma',
    upiId: 'pooja@okicici',
    shortLabel: 'Pooja Sharma',
    accountNumber: '004201558732',
    ifsc: 'ICIC0000042',
    bankName: 'ICICI Bank',
  },
  {
    id: 'priya',
    initials: 'PV',
    name: 'Priya Verma',
    upiId: 'priya@ybl',
    shortLabel: 'Priya Verma',
    accountNumber: '38291044561',
    ifsc: 'SBIN0004120',
    bankName: 'State Bank of India',
  },
];

export const LOCATION_OPTIONS: LocationOption[] = [
  { pincode: '560001', city: 'Bengaluru' },
  { pincode: '500001', city: 'Hyderabad' },
  { pincode: '400001', city: 'Mumbai' },
  { pincode: '110001', city: 'New Delhi' },
  { pincode: '600001', city: 'Chennai' },
];

export const INITIAL_BILLS: BillItem[] = [
  {
    id: 'bill-bescom',
    category: 'Electricity',
    provider: 'BESCOM Electricity',
    consumerNo: 'CA-849302145',
    dueLabel: 'Due 28 Dec 2026',
    amount: 1840,
    paid: false,
  },
  {
    id: 'bill-jio',
    category: 'Mobile Postpaid',
    provider: 'Jio Postpaid Family',
    consumerNo: '9845012345',
    dueLabel: 'Due 02 Jan 2027',
    amount: 699,
    paid: false,
  },
  {
    id: 'bill-act',
    category: 'Broadband',
    provider: 'ACT Fibernet 300 Mbps',
    consumerNo: 'ACT-10288391',
    dueLabel: 'Due 05 Jan 2027',
    amount: 1179,
    paid: false,
  },
  {
    id: 'bill-fastag',
    category: 'FASTag Recharge',
    provider: 'HDFC FASTag • KA01MQ4092',
    consumerNo: 'KA01MQ4092',
    dueLabel: 'Low Balance Alert',
    amount: 500,
    paid: false,
  },
  {
    id: 'bill-gas',
    category: 'Piped Gas',
    provider: 'GAIL Gas Bengaluru',
    consumerNo: 'GG-55410922',
    dueLabel: 'Due 10 Jan 2027',
    amount: 920,
    paid: false,
  },
  {
    id: 'bill-water',
    category: 'Water Utility',
    provider: 'BWSSB Water Board',
    consumerNo: 'BW-33902114',
    dueLabel: 'Paid on 14 Dec',
    amount: 460,
    paid: true,
  },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'txn-101',
    utr: '435812994012',
    title: 'Transfer to Pooja Sharma',
    counterparty: 'pooja@okicici',
    accountId: 'hdfc',
    accountLabel: 'HDFC Bank •••• 4092',
    type: 'debit',
    category: 'Transfer',
    modeLabel: 'UPI 2.0 Instant',
    amount: 3200,
    note: 'Weekend dinner split',
    dateLabel: '22 Dec 2026, 08:14 PM',
    status: 'Success',
  },
  {
    id: 'txn-102',
    utr: '435790118204',
    title: 'Salary Credit',
    counterparty: 'Bharat Tech Solutions',
    accountId: 'icici',
    accountLabel: 'ICICI Bank •••• 1530',
    type: 'credit',
    category: 'Bank',
    modeLabel: 'NEFT Credit',
    amount: 54800,
    note: 'Monthly salary',
    dateLabel: '20 Dec 2026, 10:02 AM',
    status: 'Success',
  },
  {
    id: 'txn-103',
    utr: '435721443019',
    title: 'Commerce Wallet Top-Up',
    counterparty: 'Self Transfer',
    accountId: 'wallet',
    accountLabel: 'Commerce Wallet',
    type: 'credit',
    category: 'Wallet',
    modeLabel: 'UPI Self',
    amount: 5000,
    note: 'Auto-load balance',
    dateLabel: '18 Dec 2026, 06:41 PM',
    status: 'Success',
  },
  {
    id: 'txn-104',
    utr: '435688310945',
    title: 'BWSSB Water Board',
    counterparty: 'BW-33902114',
    accountId: 'wallet',
    accountLabel: 'Commerce Wallet',
    type: 'debit',
    category: 'Bill',
    modeLabel: 'Bharat BillPay',
    amount: 460,
    note: 'December water bill',
    dateLabel: '14 Dec 2026, 11:25 AM',
    status: 'Success',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'UPI Core Link Active',
    message: 'All 3 linked banks & Commerce Wallet are synced for instant zero-fee transfers.',
    time: 'Just now',
    read: false,
    tone: 'green',
  },
  {
    id: 'n2',
    title: 'Bill Reminder: BESCOM',
    message: 'Electricity bill of ₹1,840.00 is due on 28 Dec 2026.',
    time: '2 hrs ago',
    read: false,
    tone: 'amber',
  },
  {
    id: 'n3',
    title: 'Wallet Top-Up Successful',
    message: '₹5,000.00 added to Commerce Wallet via HDFC Bank •••• 4092.',
    time: '18 Dec',
    read: true,
    tone: 'blue',
  },
];

export const AMOUNT_PRESETS = [500, 1000, 2000, 2500, 5000];

export function formatINR(value: number, showDecimals = true): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
}

export function generateUTR(): string {
  const randomDigits = Math.floor(10000000 + Math.random() * 89999999);
  return `4358${randomDigits}`;
}

export function getCurrentTimeLabel(): string {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function isValidUpiOrMobile(val: string): boolean {
  const trimmed = val.trim();
  const upiRegex = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;
  const mobileRegex = /^[6-9]\d{9}$/;
  return upiRegex.test(trimmed) || mobileRegex.test(trimmed);
}

export function isValidIfsc(val: string): boolean {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val.trim().toUpperCase());
}

export function getDropdownLabel(acc: BankAccount, isHidden: boolean): string {
  if (acc.isWallet) {
    return `Commerce Wallet (Bal: ₹${formatINR(acc.balance)}) [Wallet]`;
  }
  const tag = acc.id === 'hdfc' ? 'Primary' : acc.id === 'sbi' ? 'Savings' : 'Salary';
  if (isHidden) {
    return `${acc.name} ${acc.mask} (PIN Protected) [${tag}]`;
  }
  return `${acc.name} ${acc.mask} (Bal: ₹${formatINR(acc.balance)}) [${tag}]`;
}

// ---------- Shared Banking Input Validation Suite ----------

export function extractNormalizedDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function normalizeQueryForMatch(raw: string): { text: string; digits: string } {
  const trimmed = raw.trim().toLowerCase();
  const compact = trimmed.replace(/[\s-]/g, '');
  let digits = compact.replace(/\D/g, '');
  if (compact.startsWith('+91') && digits.length === 12) {
    digits = digits.slice(2);
  }
  return { text: trimmed, digits };
}

export function validateIndianMobile(raw: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'mobile' };
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      state: 'invalid',
      message: 'Enter a valid 10-digit Indian mobile number.',
      kind: 'mobile',
    };
  }
  if (/[^0-9+\s-]/.test(trimmed)) {
    return {
      state: 'invalid',
      message: 'Invalid mobile number. Use digits only (0–9).',
      kind: 'mobile',
    };
  }

  const compact = trimmed.replace(/[\s-]/g, '');
  let digits = compact;
  if (compact.startsWith('+91')) {
    digits = compact.slice(3);
  } else if (compact.startsWith('+')) {
    return {
      state: 'invalid',
      message: 'Invalid country code. Use +91 followed by 10 digits.',
      kind: 'mobile',
    };
  }

  if (/\D/.test(digits)) {
    return {
      state: 'invalid',
      message: 'Invalid mobile number format.',
      kind: 'mobile',
    };
  }
  if (digits.length === 0) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: 'Enter all 10 digits after +91.',
      kind: 'mobile',
    };
  }
  if (!/^[6-9]/.test(digits)) {
    return {
      state: 'invalid',
      message: 'Invalid mobile number. Indian numbers must start with 6, 7, 8, or 9.',
      kind: 'mobile',
    };
  }
  if (digits.length > 10) {
    return {
      state: 'invalid',
      message: 'Invalid mobile number. Enter exactly 10 digits.',
      kind: 'mobile',
    };
  }
  if (digits.length < 10) {
    const remaining = 10 - digits.length;
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: strict
        ? 'Enter a valid 10-digit Indian mobile number (e.g. 9845012345).'
        : `Enter ${remaining} more digit${remaining === 1 ? '' : 's'} for a 10-digit mobile number.`,
      kind: 'mobile',
    };
  }
  if (/^(\d)\1{9}$/.test(digits)) {
    return {
      state: 'invalid',
      message: 'Invalid mobile number. Repeated digits are not allowed.',
      kind: 'mobile',
    };
  }
  return {
    state: 'valid',
    message: 'Valid 10-digit mobile number',
    kind: 'mobile',
  };
}

export function validatePincode(raw: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'pincode' };
  const cleaned = raw.trim();
  if (/[^0-9]/.test(cleaned)) {
    return {
      state: 'invalid',
      message: 'Invalid pincode. Use 6 digits only.',
      kind: 'pincode',
    };
  }
  if (!/^[1-9]/.test(cleaned)) {
    return {
      state: 'invalid',
      message: 'Invalid pincode. Indian pincodes start with 1–9.',
      kind: 'pincode',
    };
  }
  if (cleaned.length > 6) {
    return {
      state: 'invalid',
      message: 'Invalid pincode. Enter exactly 6 digits.',
      kind: 'pincode',
    };
  }
  if (cleaned.length < 6) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: strict
        ? 'Enter a valid 6-digit Indian pincode (e.g. 560001).'
        : `Enter ${6 - cleaned.length} more digit${6 - cleaned.length === 1 ? '' : 's'} (e.g. 560001).`,
      kind: 'pincode',
    };
  }
  return { state: 'valid', message: 'Valid Indian pincode', kind: 'pincode' };
}

export function validateUpiOrMobile(raw: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'upi' };
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      state: 'invalid',
      message: 'Enter a valid UPI ID (amit@upi) or 10-digit mobile number.',
      kind: 'upi',
    };
  }
  if (trimmed.includes('@')) {
    if (/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
      return { state: 'valid', message: 'Valid UPI ID format', kind: 'upi' };
    }
    if (!strict && /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]*$/.test(trimmed)) {
      return {
        state: 'incomplete',
        message: 'Complete the UPI handle (e.g. amit@upi or name@okhdfcbank).',
        kind: 'upi',
      };
    }
    return {
      state: 'invalid',
      message: 'Invalid UPI ID. Use format like amit@upi or name@okicici.',
      kind: 'upi',
    };
  }
  if (/^[0-9+\s-]+$/.test(trimmed)) {
    return validateIndianMobile(trimmed, strict);
  }
  return {
    state: 'invalid',
    message: 'Enter a valid UPI ID (name@bank) or 10-digit mobile number.',
    kind: 'upi',
  };
}

export function validateIfscCode(raw: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'account' };
  const upper = raw.trim().toUpperCase();
  if (/[^A-Z0-9]/.test(upper)) {
    return {
      state: 'invalid',
      message: 'Invalid IFSC. Use letters and digits only (e.g. HDFC0000240).',
      kind: 'account',
    };
  }
  if (upper.length > 11) {
    return {
      state: 'invalid',
      message: 'Invalid IFSC. Must be exactly 11 characters.',
      kind: 'account',
    };
  }
  if (upper.length < 11) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: strict
        ? 'Enter a valid 11-character IFSC code (e.g. HDFC0000240).'
        : `Enter ${11 - upper.length} more characters (e.g. HDFC0000240).`,
      kind: 'account',
    };
  }
  if (!isValidIfsc(upper)) {
    return {
      state: 'invalid',
      message: 'Invalid IFSC format. 5th character must be 0 (e.g. HDFC0000240).',
      kind: 'account',
    };
  }
  return { state: 'valid', message: 'Valid IFSC code', kind: 'account' };
}

export function validateBankAccountNumber(raw: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'account' };
  const cleaned = raw.trim();
  if (/[^0-9]/.test(cleaned)) {
    return {
      state: 'invalid',
      message: 'Invalid account number. Digits only (9–18 digits).',
      kind: 'account',
    };
  }
  if (cleaned.length > 18) {
    return {
      state: 'invalid',
      message: 'Account number cannot exceed 18 digits.',
      kind: 'account',
    };
  }
  if (cleaned.length < 9) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: strict
        ? 'Enter a valid bank account number (9–18 digits).'
        : `Enter at least ${9 - cleaned.length} more digit${9 - cleaned.length === 1 ? '' : 's'}.`,
      kind: 'account',
    };
  }
  if (/^0+$/.test(cleaned)) {
    return {
      state: 'invalid',
      message: 'Invalid account number.',
      kind: 'account',
    };
  }
  return { state: 'valid', message: 'Valid account number format', kind: 'account' };
}

export function validateBeneficiaryName(raw: string): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'text' };
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 2) {
    return {
      state: 'invalid',
      message: 'Enter a valid account holder name (minimum 2 letters).',
      kind: 'text',
    };
  }
  if (/[^a-zA-Z.\s]/.test(trimmed)) {
    return {
      state: 'invalid',
      message: 'Invalid name. Use letters, spaces, and periods only.',
      kind: 'text',
    };
  }
  return { state: 'valid', message: '', kind: 'text' };
}

export function validateTransferAmount(
  amount: number,
  balance: number,
  dailyLimit: number
): ValidationResult {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      state: 'invalid',
      message: 'Enter a valid amount greater than ₹0.',
      kind: 'amount',
    };
  }
  if (amount > dailyLimit) {
    return {
      state: 'invalid',
      message: `Exceeds daily transfer limit of ₹${formatINR(dailyLimit, false)}.`,
      kind: 'amount',
    };
  }
  if (amount > balance) {
    return {
      state: 'invalid',
      message: `Insufficient balance. Available: ₹${formatINR(balance)}.`,
      kind: 'amount',
    };
  }
  return { state: 'valid', message: 'Amount verified', kind: 'amount' };
}

export function validateConsumerId(raw: string, billerId: string, strict = false): ValidationResult {
  if (!raw) return { state: 'idle', message: '', kind: 'consumer' };
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      state: 'invalid',
      message: 'Enter a valid consumer or account ID.',
      kind: 'consumer',
    };
  }

  if (billerId === 'mobile') {
    return validateIndianMobile(trimmed, strict);
  }

  if (/[^a-zA-Z0-9\s-]/.test(trimmed)) {
    return {
      state: 'invalid',
      message: 'Invalid ID. Use letters, numbers, or hyphens only.',
      kind: 'consumer',
    };
  }

  if (billerId === 'fastag') {
    const compact = trimmed.replace(/[\s-]/g, '').toUpperCase();
    const plateRegex = /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/;
    if (plateRegex.test(compact)) {
      return { state: 'valid', message: 'Valid vehicle registration / FASTag ID', kind: 'consumer' };
    }
    if (compact.length < 6) {
      return {
        state: strict ? 'invalid' : 'incomplete',
        message: 'Enter vehicle number (e.g. KA-01-MJ-9921).',
        kind: 'consumer',
      };
    }
    return {
      state: 'invalid',
      message: 'Invalid FASTag vehicle ID. Example: KA-01-MJ-9921.',
      kind: 'consumer',
    };
  }

  if (trimmed.length < 6) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: strict
        ? 'Enter a valid consumer/account ID (6–20 characters).'
        : 'Enter at least 6 characters for consumer/account ID.',
      kind: 'consumer',
    };
  }

  if (trimmed.length > 20) {
    return {
      state: 'invalid',
      message: 'Consumer/account ID cannot exceed 20 characters.',
      kind: 'consumer',
    };
  }

  return { state: 'valid', message: 'Valid consumer / account ID', kind: 'consumer' };
}

export function validateBillAmount(rawValue: string, strict = false): ValidationResult {
  if (!rawValue) {
    return strict
      ? { state: 'invalid', message: 'Enter a valid bill amount (₹10 – ₹1,00,000).', kind: 'amount' }
      : { state: 'idle', message: '', kind: 'amount' };
  }
  if (/[^0-9]/.test(rawValue)) {
    return {
      state: 'invalid',
      message: 'Invalid amount. Enter whole numbers only.',
      kind: 'amount',
    };
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num <= 0) {
    return {
      state: 'invalid',
      message: 'Enter a valid bill amount greater than ₹0.',
      kind: 'amount',
    };
  }
  if (num < 10) {
    return {
      state: strict ? 'invalid' : 'incomplete',
      message: 'Minimum bill payment amount is ₹10.',
      kind: 'amount',
    };
  }
  if (num > 100000) {
    return {
      state: 'invalid',
      message: 'Maximum single BBPS bill payment is ₹1,00,000.',
      kind: 'amount',
    };
  }
  return { state: 'valid', message: 'Valid bill amount', kind: 'amount' };
}

export function validateBankingSearchQuery(
  rawValue: string,
  options?: { strict?: boolean; knownIds?: string[] }
): ValidationResult {
  if (rawValue === '') return { state: 'idle', message: '' };

  const strict = options?.strict ?? false;
  const knownIds = (options?.knownIds ?? []).map((id) => extractNormalizedDigits(id)).filter(Boolean);
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return {
      state: 'invalid',
      message: 'Invalid input. Spaces only are not allowed.',
      kind: 'text',
    };
  }

  if (trimmed.length > 60) {
    return {
      state: 'invalid',
      message: 'Invalid input. Search query cannot exceed 60 characters.',
      kind: 'text',
    };
  }

  if (/[^a-zA-Z0-9\s@._\-#/+₹,•]/.test(trimmed)) {
    return {
      state: 'invalid',
      message: 'Invalid input. Remove special symbols (use letters, numbers, @, ., -, or #).',
      kind: 'text',
    };
  }

  if (!/[a-zA-Z0-9]/.test(trimmed)) {
    return {
      state: 'invalid',
      message: 'Enter a valid payee name, mobile number, UPI ID, or UTR.',
      kind: 'text',
    };
  }

  // UPI ID check
  if (trimmed.includes('@')) {
    if (/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
      return { state: 'valid', message: 'Valid UPI ID', kind: 'upi' };
    }
    if (!strict && /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]*$/.test(trimmed)) {
      return {
        state: 'incomplete',
        message: 'Complete the UPI handle (e.g. amit@upi or name@okicici).',
        kind: 'upi',
      };
    }
    return {
      state: 'invalid',
      message: 'Invalid UPI ID format. Example: amit@upi or name@okhdfcbank.',
      kind: 'upi',
    };
  }

  // +91 / international phone input check
  const compact = trimmed.replace(/[\s-]/g, '');
  if (compact.startsWith('+')) {
    return validateIndianMobile(trimmed, strict);
  }

  // Purely numeric input (mobile, UTR, consumer ID, account number, amount, or card last 4)
  if (/^\d+$/.test(compact)) {
    if (/^0+$/.test(compact)) {
      return {
        state: 'invalid',
        message: 'Invalid input. Enter a valid mobile number, amount, or UTR.',
        kind: 'mobile',
      };
    }

    const matchesKnown = knownIds.some((id) => id.includes(compact));
    const exactKnown = knownIds.some((id) => id === compact);

    if (compact.length <= 4) {
      return { state: 'valid', message: '', kind: 'text' };
    }

    if (compact.length >= 5 && compact.length <= 9) {
      if (matchesKnown) {
        return {
          state: 'valid',
          message: 'Matching account, mobile, or reference',
          kind: 'utr',
        };
      }
      if (!/^[6-9]/.test(compact)) {
        return {
          state: 'invalid',
          message:
            'Invalid number. Indian mobile numbers start with 6–9 (10 digits), or enter a 12-digit UTR.',
          kind: 'mobile',
        };
      }
      const remaining = 10 - compact.length;
      return {
        state: strict ? 'invalid' : 'incomplete',
        message: strict
          ? 'Enter a valid 10-digit mobile number (e.g. 9845012345) or 12-digit UTR.'
          : `Enter ${remaining} more digit${remaining === 1 ? '' : 's'} for a 10-digit mobile number.`,
        kind: 'mobile',
      };
    }

    if (compact.length === 10) {
      if (exactKnown && !/^[6-9]/.test(compact)) {
        return {
          state: 'valid',
          message: 'Valid consumer / reference ID',
          kind: 'consumer',
        };
      }
      if (/^[6-9]\d{9}$/.test(compact) && !/^(\d)\1{9}$/.test(compact)) {
        return {
          state: 'valid',
          message: 'Valid 10-digit mobile number',
          kind: 'mobile',
        };
      }
      return {
        state: 'invalid',
        message:
          'Invalid mobile number. Enter a valid 10-digit Indian number starting with 6, 7, 8, or 9.',
        kind: 'mobile',
      };
    }

    if (compact.length === 11) {
      if (matchesKnown) {
        return { state: 'valid', message: 'Matching reference number', kind: 'account' };
      }
      return {
        state: 'invalid',
        message: 'Invalid length. Mobile numbers are 10 digits and UTR numbers are 12 digits.',
        kind: 'mobile',
      };
    }

    if (compact.length === 12) {
      return { state: 'valid', message: 'Valid 12-digit UTR reference', kind: 'utr' };
    }

    if (compact.length >= 13 && compact.length <= 18) {
      if (matchesKnown) {
        return { state: 'valid', message: 'Matching linked bank account number', kind: 'account' };
      }
      return {
        state: 'invalid',
        message: 'Invalid input. Mobile: 10 digits, UTR: 12 digits.',
        kind: 'account',
      };
    }

    return {
      state: 'invalid',
      message: 'Invalid input. Too many digits (max 10 for mobile, 12 for UTR).',
      kind: 'mobile',
    };
  }

  // Rupee amount query (e.g. ₹2,500)
  if (trimmed.includes('₹')) {
    const cleaned = trimmed.replace(/[₹,\s]/g, '');
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(cleaned) || Number(cleaned) <= 0) {
      return {
        state: 'invalid',
        message: 'Invalid amount format. Example: ₹2,500 or 2500.',
        kind: 'amount',
      };
    }
    return { state: 'valid', message: 'Valid amount search', kind: 'amount' };
  }

  return { state: 'valid', message: '', kind: 'text' };
}
