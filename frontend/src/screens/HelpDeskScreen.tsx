import { useEffect, useState } from 'react';
import {
  Search,
  Home,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Phone,
  PhoneCall,
  XCircle,
  X,
  Copy,
  Check,
  ShieldCheck,
  FileText,
  Download,
  Paperclip,
  Mic,
  Smile,
  Send,
  PlusCircle,
  Bell,
  HelpCircle,
  Headphones,
  MessageSquare,
  Calendar,
  Clock,
  Globe,
  CheckCircle2,
  AlertCircle,
  Landmark,
} from 'lucide-react';
import {
  INITIAL_CONVERSATIONS,
  type Conversation,
  type ChatMessage,
} from '../data/helpDeskData';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'task' | 'alert' | 'update';
  unread: boolean;
}

const QUEUE_LINES = [
  {
    lineName: 'Line 1',
    agent: 'Kavita R.',
    role: 'Senior Technical Specialist',
    initials: 'KR',
  },
  {
    lineName: 'Line 2',
    agent: 'Rohan M.',
    role: 'Priority Grievance Officer',
    initials: 'RM',
  },
  {
    lineName: 'Line 3',
    agent: 'Ananya S.',
    role: 'Escalation Desk Specialist',
    initials: 'AS',
  },
];

const QUEUE_STATUS_MESSAGES = [
  { label: '2nd in line', note: 'Connecting to agent...' },
  { label: 'Lines are busy', note: 'Waiting for free slot...' },
  { label: 'Changing line...', note: 'Checking backup agents...' },
  { label: '1st in line', note: 'Almost connected!' },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Task: Verify Voucher PIN Sync',
    description:
      'Aakash Verma verified UTR 429810482910. Please confirm receipt of your ₹2,500 gift voucher PIN in Ticket #TK-884210.',
    time: '2 mins ago',
    type: 'task',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Callback Queue Update',
    description:
      'You are 2nd in line with Kavita R. (Senior Technical Specialist). Estimated wait time is ~1m 30s.',
    time: '5 mins ago',
    type: 'alert',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Document Ready for Download',
    description:
      'HDFC_Passbook_Oct26.pdf (Digitally Signed) has been attached to your active grievance thread.',
    time: '12 mins ago',
    type: 'update',
    unread: true,
  },
  {
    id: 'n4',
    title: 'Ticket #TK-8021 Resolved',
    description:
      'E-Kart delivery rescheduled before 6 PM. Thank you for rating our support 5/5!',
    time: 'Yesterday',
    type: 'update',
    unread: false,
  },
];

const FAQ_ITEMS = [
  {
    id: 'faq1',
    question: 'What should I do if my UPI payment is debited but pending?',
    answer:
      'Most pending UPI transactions are automatically settled or refunded within 24–48 hours. If it is still pending, share your UTR number with our Help Desk agent in the chat window for an NPCI ledger check.',
  },
  {
    id: 'faq2',
    question: 'How long does it take to receive a gift voucher after payment?',
    answer:
      'Verified gift vouchers are typically delivered within a few minutes. If your order status stays on processing, click "Call Agent" or reply in your active ticket with the order ID.',
  },
  {
    id: 'faq3',
    question: 'How can I update my registered mobile number for callbacks?',
    answer:
      'Click the "Update Phone" button inside the Live Dispatch Tracker panel on the right, enter your new number, and save it to receive your callback there.',
  },
  {
    id: 'faq4',
    question: 'Is the 1800-123-4567 support line toll-free and 24×7?',
    answer:
      'Yes, 1800-123-4567 is toll-free. General support operates from 8:00 AM – 11:00 PM IST (all 7 days), and the Emergency Escalation Desk for UPI & card fraud is available 24×7.',
  },
  {
    id: 'faq5',
    question: 'How do I reschedule a call or speak in my preferred language?',
    answer:
      'Use the "Schedule a Call" card in the bottom-right Voice & Phone Support panel to pick a convenient time slot and select English, Hindi, Telugu, or Tamil.',
  },
];

const INDIA_CUSTOMER_CARE_NUMBERS = [
  {
    id: 'in-national',
    region: 'All-India National Toll-Free',
    languages: 'English, Hindi & Regional',
    number: '1800-123-4567',
    hours: '8:00 AM – 11:00 PM IST',
  },
  {
    id: 'in-fraud',
    region: '24×7 UPI & Card Fraud Desk',
    languages: 'Priority Escalation',
    number: '1800-123-9999',
    hours: '24×7 Emergency Support',
  },
  {
    id: 'in-north',
    region: 'North India (Delhi, UP, Punjab, Rajasthan)',
    languages: 'Hindi, Punjabi, English',
    number: '1800-120-4100',
    hours: '8:00 AM – 10:00 PM IST',
  },
  {
    id: 'in-south',
    region: 'South India (AP, Telangana, TN, Karnataka, Kerala)',
    languages: 'Telugu, Tamil, Kannada, Malayalam',
    number: '1800-120-4200',
    hours: '8:00 AM – 10:00 PM IST',
  },
  {
    id: 'in-west',
    region: 'West India (Maharashtra, Gujarat, Goa, MP)',
    languages: 'Marathi, Gujarati, Hindi, English',
    number: '1800-120-4300',
    hours: '8:00 AM – 10:00 PM IST',
  },
  {
    id: 'in-east',
    region: 'East & North-East India (WB, Odisha, Bihar, Assam)',
    languages: 'Bengali, Odia, Assamese, Hindi',
    number: '1800-120-4400',
    hours: '8:00 AM – 10:00 PM IST',
  },
];

export function HelpDeskScreen() {
  const [conversations, setConversations] =
    useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string>('1');
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [timeSlot, setTimeSlot] = useState('Today, 4:30 PM - 5:00 PM');
  const [language, setLanguage] = useState('English');
  const [registeredMobile, setRegisteredMobile] = useState('+91 98765 43210');
  const [callbackActive, setCallbackActive] = useState(true);
  const [scheduleConfirmed, setScheduleConfirmed] = useState(false);

  // Running queue line & active line rotation state
  const [queueIndex, setQueueIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [switchingLine, setSwitchingLine] = useState(false);

  // Countdown timer state (starts at 90 seconds = 1m 30s)
  const [waitSeconds, setWaitSeconds] = useState(90);

  // Pop-up modal state for "Call Agent"
  const [showCallModal, setShowCallModal] = useState(false);
  const [callInitiated, setCallInitiated] = useState(false);

  // Pop-up modal state for "End Chat" -> "Create New Chat"
  const [showEndChatModal, setShowEndChatModal] = useState(false);
  const [chatEndedInModal, setChatEndedInModal] = useState(false);

  // Pop-up modal state for "Update Phone"
  const [showUpdatePhoneModal, setShowUpdatePhoneModal] = useState(false);
  const [newPhoneInput, setNewPhoneInput] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneUpdated, setPhoneUpdated] = useState(false);

  // Pop-up modal state for "Cancel Request"
  const [showCancelRequestModal, setShowCancelRequestModal] = useState(false);
  const [requestCancelledInModal, setRequestCancelledInModal] = useState(false);

  // Pop-up modal state for "Call Now" & Navbar Phone Icon (Toll-Free)
  const [showCallNowModal, setShowCallNowModal] = useState(false);
  const [copiedTollFree, setCopiedTollFree] = useState(false);
  const tollFreeNumber = '1800-123-4567';

  // Pop-up modal state for "Request" (Immediate Callback)
  const [showRequestCallbackModal, setShowRequestCallbackModal] =
    useState(false);
  const [callbackPhoneInput, setCallbackPhoneInput] = useState('');
  const [callbackPhoneError, setCallbackPhoneError] = useState('');
  const [callbackRequestedInModal, setCallbackRequestedInModal] =
    useState(false);

  // Pop-up modal state for Question (?) Icon (FAQ)
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq1');

  // Pop-up modal state for Headphones Icon (All-India Customer Care Numbers)
  const [showCustomerCareModal, setShowCustomerCareModal] = useState(false);
  const [copiedCareId, setCopiedCareId] = useState<string | null>(null);

  // Pop-up modal state for Bell Icon (Notifications & Tasks)
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  // Auto-rotate queue status messages while waiting
  useEffect(() => {
    if (!callbackActive) return;
    const timer = setInterval(() => {
      setQueueIndex((prev) => (prev + 1) % QUEUE_STATUS_MESSAGES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [callbackActive]);

  // Countdown timer running backwards from 1m 30s (90s) to 0, then auto-switching to another line
  useEffect(() => {
    if (!callbackActive) return;
    const countdown = setInterval(() => {
      setWaitSeconds((prev) => {
        if (prev > 1) return prev - 1;
        // 1:30 min over -> previous line busy, connect another line and restart 1m 30s timer
        setSwitchingLine(true);
        setLineIndex((currLine) => (currLine + 1) % QUEUE_LINES.length);
        setQueueIndex(0);
        setTimeout(() => setSwitchingLine(false), 2500);
        return 90;
      });
    }, 1000);
    return () => clearInterval(countdown);
  }, [callbackActive]);

  const formatWaitTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const currentLine = QUEUE_LINES[lineIndex];
  const currentQueue = QUEUE_STATUS_MESSAGES[queueIndex];
  const unreadCount = notifications.filter((n) => n.unread).length;

  const activeConv =
    conversations.find((c) => c.id === activeId) || conversations[0];

  const activeCount = conversations.filter((c) => c.status === 'active').length;
  const resolvedCount = conversations.filter(
    (c) => c.status === 'resolved' || c.status === 'closed'
  ).length;

  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticketId.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'active') return c.status === 'active';
    if (filter === 'resolved')
      return c.status === 'resolved' || c.status === 'closed';
    return true;
  });

  const handleManualLineSwitch = () => {
    if (!callbackActive) return;
    setSwitchingLine(true);
    setLineIndex((currLine) => (currLine + 1) % QUEUE_LINES.length);
    setQueueIndex(0);
    setWaitSeconds(90);
    setTimeout(() => setSwitchingLine(false), 2500);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(activeConv.caseLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyTollFree = () => {
    navigator.clipboard.writeText(tollFreeNumber);
    setCopiedTollFree(true);
    setTimeout(() => setCopiedTollFree(false), 2000);
  };

  const handleCopyCareNumber = (id: string, num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedCareId(id);
    setTimeout(() => setCopiedCareId(null), 2000);
  };

  const handleOpenCallNowModal = () => {
    setCopiedTollFree(false);
    setShowCallNowModal(true);
  };

  const handleOpenCallModal = () => {
    setCallInitiated(false);
    setShowCallModal(true);
  };

  const handleConfirmCall = () => {
    setCallbackActive(true);
    setQueueIndex(0);
    setLineIndex(0);
    setWaitSeconds(90);
    setSwitchingLine(false);
    setCallInitiated(true);
  };

  const handleOpenEndChatModal = () => {
    setChatEndedInModal(false);
    setShowEndChatModal(true);
  };

  const handleConfirmEndChat = () => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, status: 'closed', preview: 'Chat ended by user.' }
          : c
      )
    );
    setChatEndedInModal(true);
  };

  const handleOpenUpdatePhoneModal = () => {
    setNewPhoneInput(registeredMobile);
    setPhoneError('');
    setPhoneUpdated(false);
    setShowUpdatePhoneModal(true);
  };

  const handleConfirmUpdatePhone = () => {
    const trimmed = newPhoneInput.trim();
    if (!trimmed) {
      setPhoneError('Please enter a valid mobile number.');
      return;
    }
    setRegisteredMobile(trimmed);
    setPhoneError('');
    setPhoneUpdated(true);
  };

  const handleOpenCancelRequestModal = () => {
    setRequestCancelledInModal(false);
    setShowCancelRequestModal(true);
  };

  const handleConfirmCancelRequest = () => {
    setCallbackActive(false);
    setSwitchingLine(false);
    setRequestCancelledInModal(true);
  };

  const handleOpenRequestCallbackModal = () => {
    setCallbackPhoneInput(registeredMobile);
    setCallbackPhoneError('');
    setCallbackRequestedInModal(false);
    setShowRequestCallbackModal(true);
  };

  const handleConfirmRequestCallback = () => {
    const trimmed = callbackPhoneInput.trim();
    if (!trimmed) {
      setCallbackPhoneError('Please enter a valid mobile number.');
      return;
    }
    setRegisteredMobile(trimmed);
    setCallbackActive(true);
    setQueueIndex(0);
    setLineIndex(0);
    setWaitSeconds(90);
    setSwitchingLine(false);
    setCallbackPhoneError('');
    setCallbackRequestedInModal(true);
  };

  const handleSendMessage = (textOverride?: string) => {
    const text = (textOverride ?? messageInput).trim();
    if (!text) return;

    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              messages: [...c.messages, newMsg],
              preview: text,
              time: 'Just now',
            }
          : c
      )
    );
    if (!textOverride) setMessageInput('');
  };

  const handleStartNewChat = () => {
    const newId = `${Date.now()}`;
    const newTicket = `#TK-${Math.floor(100000 + Math.random() * 900000)}`;
    const newConv: Conversation = {
      id: newId,
      title: `New Support Query - ${newTicket}`,
      preview: 'Connected to Bharat Support Desk...',
      time: 'Just now',
      status: 'active',
      tag: 'General Inquiry',
      ticketId: newTicket,
      agentName: 'Aakash Verma',
      agentRole: 'Senior Grievance Officer',
      agentId: 'BC-SUP-4091',
      agentInitials: 'AV',
      caseLink: `https://bharatpay.in/support/t/${newTicket.replace('#', '')}`,
      messages: [
        {
          id: `sys-${newId}`,
          sender: 'system',
          text: `End-to-End Encrypted RBI compliant audit trail initiated • Ref ${newTicket}`,
        },
        {
          id: `ag-${newId}`,
          sender: 'agent',
          text: 'Namaste Rajesh ji! How can I assist you with your Bharat Commerce & Pay account today?',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newId);
    setFilter('all');
    setShowEndChatModal(false);
    setChatEndedInModal(false);
  };

  const renderAgentText = (text?: string) => {
    if (!text) return null;
    const parts = text.split(/(429810482910)/g);
    return parts.map((part, idx) =>
      part === '429810482910' ? (
        <span
          key={idx}
          className="inline-block rounded bg-[#e8eefb] px-1.5 py-0.5 font-semibold text-[#1a3f8b]"
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <div className="bg-[#f4f6fb] font-sans text-[#14213d]">
      {/* ================= TOP NAVBAR (single-line items) ================= */}
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-2.5">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0d2b6b] text-white">
              <Landmark className="h-5 w-5" />
            </div>
            <span className="whitespace-nowrap text-[15px] font-bold text-[#0d2b6b]">
              Bharat Commerce &amp; Pay
            </span>
          </div>

          {/* Search */}
          <div className="relative hidden max-w-[260px] flex-1 md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              placeholder="Search transactions, UPI..."
              className="w-full rounded-lg border border-[#d9e2ec] bg-[#f8fafc] py-2 pl-9 pr-3 text-sm text-[#1e293b] placeholder-[#94a3b8] focus:border-[#0d2b6b] focus:outline-none"
            />
          </div>

          {/* Nav Links */}
          <nav className="hidden items-center gap-5 text-[13px] font-medium text-[#334155] lg:flex">
            <a href="#orders" className="whitespace-nowrap hover:text-[#0d2b6b]">
              Orders
            </a>
            <a
              href="#payments"
              className="whitespace-nowrap hover:text-[#0d2b6b]"
            >
              Payments &amp; UPI
            </a>
            <a
              href="#disputes"
              className="whitespace-nowrap hover:text-[#0d2b6b]"
            >
              Disputes
            </a>
            <a
              href="#help-desk"
              className="flex items-center gap-1.5 whitespace-nowrap border-b-2 border-[#0d2b6b] pb-1 pt-1 font-semibold text-[#0d2b6b]"
            >
              <Headphones className="h-4 w-4 shrink-0" />
              <span>Help Desk</span>
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenCallNowModal}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[12px] font-bold text-[#dc2626] transition hover:bg-[#fee2e2]"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{tollFreeNumber}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotificationsModal(true)}
              aria-label="Notifications and Tasks"
              className="relative rounded-lg p-1.5 text-[#334155] transition hover:bg-[#eef2ff] hover:text-[#0d2b6b]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#dc2626] px-1 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowCustomerCareModal(true)}
              aria-label="All-India Customer Care Numbers"
              className="rounded-lg p-1.5 text-[#334155] transition hover:bg-[#eef2ff] hover:text-[#0d2b6b]"
            >
              <Headphones className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowFaqModal(true)}
              aria-label="Help and Frequently Asked Questions"
              className="rounded-lg p-1.5 text-[#334155] transition hover:bg-[#eef2ff] hover:text-[#0d2b6b]"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <div className="h-6 w-px bg-[#e2e8f0]" />

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d2b6b] text-xs font-bold text-white">
                RS
              </div>
              <div className="hidden leading-tight xl:block">
                <div className="whitespace-nowrap text-[12px] font-semibold text-[#0f172a]">
                  Namaste, Rajesh S.
                </div>
                <div className="whitespace-nowrap text-[10px] font-medium text-[#16a34a]">
                  • Verified Citizen
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ================= BREADCRUMB BAR ================= */}
      <div className="border-b border-[#e2e8f0] bg-[#eef2f9]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[12px]">
          <div className="flex items-center gap-1.5 text-[#475569]">
            <span>Help &amp; Grievance</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" />
            <span className="font-semibold text-[#0d2b6b]">
              Bharat Support Hub
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#cbd5e1] bg-white px-3.5 py-1 text-[11px] font-medium text-[#0f172a] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
            <span>Ombudsman Desk Online</span>
            <span className="text-[#94a3b8]">•</span>
            <span className="text-[#475569]">Avg. resolution: 8 mins</span>
          </div>
        </div>
      </div>

      {/* ================= MAIN 3-COLUMN WORKSPACE ================= */}
      <main className="mx-auto max-w-[1440px] px-5 py-5">
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[295px_minmax(0,1fr)_315px]">
          {/* ---------- LEFT: CONVERSATIONS ---------- */}
          <section className="flex flex-col rounded-xl border border-[#d9e2ec] bg-white shadow-sm lg:h-[600px]">
            <div className="shrink-0 border-b border-[#e2e8f0] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#0d2b6b]" />
                  <h2 className="text-[16px] font-bold text-[#0f172a]">
                    Conversations
                  </h2>
                </div>
                <span className="rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#0d2b6b]">
                  {conversations.length} total
                </span>
              </div>

              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tickets or conversations..."
                  className="w-full rounded-lg border border-[#d9e2ec] bg-[#f8fafc] py-2 pl-8 pr-3 text-[12px] text-[#0f172a] placeholder-[#94a3b8] focus:border-[#0d2b6b] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setFilter('all')}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    filter === 'all'
                      ? 'bg-[#0d2b6b] text-white'
                      : 'border border-[#d9e2ec] bg-white text-[#334155] hover:bg-[#f8fafc]'
                  }`}
                >
                  All ({conversations.length})
                </button>
                <button
                  onClick={() => setFilter('active')}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    filter === 'active'
                      ? 'bg-[#0d2b6b] text-white'
                      : 'border border-[#d9e2ec] bg-white text-[#334155] hover:bg-[#f8fafc]'
                  }`}
                >
                  Active ({activeCount})
                </button>
                <button
                  onClick={() => setFilter('resolved')}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    filter === 'resolved'
                      ? 'bg-[#0d2b6b] text-white'
                      : 'border border-[#d9e2ec] bg-white text-[#334155] hover:bg-[#f8fafc]'
                  }`}
                >
                  Resolved ({resolvedCount})
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
              {filteredConversations.map((conv) => {
                const isSelected = conv.id === activeConv.id;
                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveId(conv.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-l-4 border-[#93c5fd] border-l-[#0d2b6b] bg-[#f0f5ff]'
                        : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      {conv.status === 'active' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                          Agent Active
                        </span>
                      )}
                      {conv.status === 'resolved' && (
                        <span className="rounded-full bg-[#e2e8f0] px-2 py-0.5 text-[10px] font-semibold text-[#334155]">
                          Resolved
                        </span>
                      )}
                      {conv.status === 'closed' && (
                        <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                          Closed
                        </span>
                      )}
                      <span className="text-[10px] text-[#64748b]">
                        {conv.time}
                      </span>
                    </div>

                    <div className="text-[13px] font-bold leading-snug text-[#0f172a]">
                      {conv.title}
                    </div>
                    <div className="mt-1 truncate text-[11px] text-[#475569]">
                      {conv.preview}
                    </div>

                    {conv.tag && (
                      <div className="mt-2 flex items-center justify-between">
                        {conv.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0d2b6b]">
                            <FileText className="h-3 w-3" />
                            {conv.tag}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#15803d]">
                            <CheckCircle2 className="h-3 w-3" />
                            {conv.tag}
                          </span>
                        )}
                        {conv.status === 'active' && (
                          <span className="h-2 w-2 rounded-full bg-[#0d2b6b]" />
                        )}
                      </div>
                    )}

                    {conv.status === 'closed' && (
                      <div className="mt-1.5 text-[10px] text-[#64748b]">
                        Ticket {conv.ticketId}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 border-t border-[#e2e8f0] p-3">
              <button
                onClick={handleStartNewChat}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#cbd5e1] bg-white py-2.5 text-[13px] font-semibold text-[#0d2b6b] transition hover:bg-[#f8fafc]"
              >
                <PlusCircle className="h-4 w-4" />
                Start New Chat
              </button>
            </div>
          </section>

          {/* ---------- CENTER: CHAT WINDOW ---------- */}
          <section className="flex min-w-0 flex-col rounded-xl border border-[#d9e2ec] bg-white shadow-sm lg:h-[600px]">
            {/* Agent Header */}
            <div className="shrink-0 border-b border-[#e2e8f0] p-4">
              <div className="flex items-start gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0d2b6b] text-sm font-bold text-white">
                  {activeConv.agentInitials}
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#16a34a]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[16px] font-bold text-[#0f172a]">
                      {activeConv.agentName}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-[10px] font-semibold text-[#0d2b6b]">
                      <ShieldCheck className="h-3 w-3" />
                      Govt Regulated
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#475569]">
                    {activeConv.agentRole} • ID: {activeConv.agentId} •{' '}
                    <span className="font-semibold text-[#16a34a]">
                      Usually replies &lt; 1 min
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons row */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleOpenCallModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0d2b6b] hover:bg-[#f8fafc]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Agent
                </button>
                <button
                  onClick={handleOpenEndChatModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#fca5a5] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#dc2626] hover:bg-[#fef2f2]"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  End Chat
                </button>
              </div>

              {/* Direct Case Link */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#d9e2ec] bg-[#f8fafc] px-3 py-2 text-[11px]">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 font-semibold text-[#475569]">
                    Direct Case Link:
                  </span>
                  <span className="truncate font-mono text-[#0d2b6b]">
                    {activeConv.caseLink}
                  </span>
                </div>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#cbd5e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f1f5f9]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3 w-3 text-[#16a34a]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {activeConv.messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-1 text-[11px] font-medium text-[#15803d]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                if (msg.sender === 'user') {
                  return (
                    <div key={msg.id} className="flex flex-col items-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0d2b6b] px-4 py-3 text-[13px] leading-relaxed text-white shadow-sm">
                        {msg.text}
                      </div>
                      {msg.time && (
                        <span className="mt-1 text-[10px] text-[#64748b]">
                          {msg.time}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d2b6b] text-[11px] font-bold text-white">
                      {activeConv.agentInitials}
                    </div>
                    <div className="min-w-0 max-w-[85%] space-y-2">
                      <div className="rounded-2xl rounded-tl-sm border border-[#e2e8f0] bg-white px-4 py-3 text-[13px] leading-relaxed text-[#0f172a] shadow-sm">
                        {renderAgentText(msg.text)}
                      </div>
                      {(msg.time || msg.statusText) && (
                        <div className="flex items-center gap-1.5 text-[10px] text-[#64748b]">
                          {msg.time && <span>{msg.time}</span>}
                          {msg.time && msg.statusText && <span>•</span>}
                          {msg.statusText && (
                            <span className="font-semibold text-[#16a34a]">
                              {msg.statusText}
                            </span>
                          )}
                        </div>
                      )}
                      {msg.attachment && (
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-white p-3 shadow-sm">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#fef2f2] text-[#dc2626]">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-[12px] font-semibold text-[#0f172a]">
                                {msg.attachment.name}
                              </div>
                              <div className="text-[10px] text-[#64748b]">
                                {msg.attachment.size}
                              </div>
                            </div>
                          </div>
                          <button
                            aria-label="Download attachment"
                            className="rounded-lg p-1.5 text-[#0d2b6b] hover:bg-[#f1f5f9]"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-[#e2e8f0] p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-[#64748b]">Suggested:</span>
                {[
                  'Yes, verified!',
                  'Need invoice copy',
                  'Speak to supervisor',
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleSendMessage(chip)}
                    className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 font-semibold text-[#0d2b6b] transition hover:bg-[#dbeafe]"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#cbd5e1] bg-white p-2.5 focus-within:border-[#0d2b6b]">
                <textarea
                  rows={2}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type your message or query here..."
                  className="w-full resize-none bg-transparent text-[13px] text-[#0f172a] placeholder-[#94a3b8] focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[#64748b]">
                    <button
                      aria-label="Attach file"
                      className="hover:text-[#0d2b6b]"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <button
                      aria-label="Voice input"
                      className="hover:text-[#0d2b6b]"
                    >
                      <Mic className="h-4 w-4" />
                    </button>
                    <button
                      aria-label="Emoji"
                      className="hover:text-[#0d2b6b]"
                    >
                      <Smile className="h-4 w-4" />
                    </button>
                    <span className="hidden text-[11px] text-[#94a3b8] sm:inline">
                      Press Enter to send
                    </span>
                  </div>
                  <button
                    onClick={() => handleSendMessage()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#091f4e]"
                  >
                    Send
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ---------- RIGHT: TRACKER & VOICE SUPPORT ---------- */}
          <aside className="space-y-4">
            {/* Live Dispatch Tracker */}
            <div className="overflow-hidden rounded-xl border border-[#d9e2ec] bg-white shadow-sm">
              <div className="flex items-center justify-between bg-[#0d2b6b] px-4 py-3 text-white">
                <div className="flex items-center gap-2 text-[14px] font-bold">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
                  Live Dispatch Tracker
                </div>
                <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                  #TK-CALL-7734
                </span>
              </div>

              <div className="p-4">
                <div className="mb-3 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#64748b]">Status</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      callbackActive
                        ? switchingLine
                          ? 'bg-[#e0e7ff] text-[#3730a3]'
                          : 'bg-[#fef3c7] text-[#b45309]'
                        : 'bg-[#f1f5f9] text-[#475569]'
                    }`}
                  >
                    {callbackActive
                      ? switchingLine
                        ? `Switching to ${currentLine.lineName}`
                        : `${currentLine.lineName} • In-Queue`
                      : 'Cancelled'}
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleManualLineSwitch}
                    title="Click to switch to another available line"
                    className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-2.5 text-center transition hover:border-[#93c5fd] hover:bg-[#eff6ff]"
                  >
                    <div className="text-[10px] text-[#64748b]">
                      Queue Position
                    </div>
                    <div className="mt-0.5 text-[13px] font-bold text-[#0d2b6b]">
                      {callbackActive
                        ? switchingLine
                          ? 'Prev. line busy'
                          : currentQueue.label
                        : '—'}
                    </div>
                    {callbackActive && (
                      <div className="mt-0.5 text-[9px] font-medium text-[#64748b]">
                        {switchingLine
                          ? `Connecting ${currentLine.lineName}...`
                          : `${currentLine.lineName} • ${currentQueue.note}`}
                      </div>
                    )}
                  </button>
                  <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-2.5 text-center">
                    <div className="text-[10px] text-[#64748b]">
                      Est. Wait Time
                    </div>
                    <div className="mt-0.5 font-mono text-[15px] font-bold text-[#16a34a]">
                      {callbackActive ? formatWaitTime(waitSeconds) : '—'}
                    </div>
                    {callbackActive && (
                      <div className="mt-0.5 text-[9px] font-medium text-[#15803d]">
                        {switchingLine
                          ? 'Timer reset to 1:30'
                          : currentLine.lineName}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Stepper */}
                <div className="mb-1 flex justify-between text-[10px] font-semibold">
                  <span className="text-[#0d2b6b]">1. Connecting</span>
                  <span className="text-[#d97706]">2. Agent Assigned</span>
                  <span
                    className={
                      callbackActive && waitSeconds <= 15
                        ? 'text-[#16a34a]'
                        : 'text-[#94a3b8]'
                    }
                  >
                    3. Ringing
                  </span>
                </div>
                <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                  <div
                    className={`flex h-full transition-all ${
                      callbackActive
                        ? waitSeconds <= 15
                          ? 'w-full'
                          : 'w-2/3'
                        : 'w-0'
                    }`}
                  >
                    <div className="h-full w-1/2 bg-[#0d2b6b]" />
                    <div
                      className={`h-full w-1/2 ${
                        waitSeconds <= 15 ? 'bg-[#16a34a]' : 'bg-[#f59e0b]'
                      }`}
                    />
                  </div>
                </div>

                {/* Assigned Agent (updates with the active line) */}
                <div className="mb-3 flex items-center justify-between rounded-lg border border-[#e2e8f0] bg-white p-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef2ff] text-[11px] font-bold text-[#0d2b6b]">
                      {currentLine.initials}
                    </div>
                    <div className="leading-tight">
                      <div className="text-[12px] font-bold text-[#0f172a]">
                        {currentLine.agent}
                      </div>
                      <div className="text-[10px] text-[#64748b]">
                        {currentLine.role}
                      </div>
                    </div>
                  </div>
                  <PhoneCall className="h-4 w-4 text-[#16a34a]" />
                </div>

                <div className="mb-3 flex items-center justify-between text-[11px]">
                  <span className="text-[#64748b]">Registered Mobile:</span>
                  <span className="font-bold text-[#0f172a]">
                    {registeredMobile}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleOpenCancelRequestModal}
                    className="rounded-lg border border-[#fca5a5] bg-white py-2 text-[11px] font-semibold text-[#dc2626] hover:bg-[#fef2f2]"
                  >
                    Cancel Request
                  </button>
                  <button
                    onClick={handleOpenUpdatePhoneModal}
                    className="rounded-lg border border-[#cbd5e1] bg-white py-2 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f8fafc]"
                  >
                    Update Phone
                  </button>
                </div>
              </div>
            </div>

            {/* Voice & Phone Support */}
            <div className="rounded-xl border border-[#d9e2ec] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef2ff] text-[#0d2b6b]">
                  <Headphones className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <h3 className="text-[14px] font-bold text-[#0f172a]">
                    Voice &amp; Phone Support
                  </h3>
                  <p className="text-[10px] text-[#64748b]">
                    Authorized voice grievance desk
                  </p>
                </div>
              </div>

              <div className="mb-3 space-y-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3 text-[11px]">
                <div className="flex items-start gap-2 text-[#15803d]">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>Operating Hours: 8:00 AM – 11:00 PM IST (All 7 Days)</span>
                </div>
                <div className="flex items-start gap-2 text-[#dc2626]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    24×7 Emergency Escalation Desk active for UPI &amp; Card
                    fraud reporting
                  </span>
                </div>
              </div>

              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#e2e8f0] p-3">
                <div className="leading-tight">
                  <div className="text-[12px] font-bold text-[#0f172a]">
                    Instant Voice Call
                  </div>
                  <div className="text-[10px] text-[#64748b]">
                    Toll-Free {tollFreeNumber} (Zero charges)
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-[#16a34a]">
                    Connect in ~45 seconds
                  </div>
                </div>
                <button
                  onClick={handleOpenCallNowModal}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#091f4e]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </button>
              </div>

              <div className="mb-3 flex items-center justify-between rounded-lg border border-[#e2e8f0] p-3">
                <div className="leading-tight">
                  <div className="text-[12px] font-bold text-[#0f172a]">
                    Request Immediate Callback
                  </div>
                  <div className="text-[10px] text-[#64748b]">
                    To registered: {registeredMobile}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-[#0d2b6b]">
                    Direct callback within 2 minutes
                  </div>
                </div>
                <button
                  onClick={handleOpenRequestCallbackModal}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#0d2b6b] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f0f5ff]"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Request
                </button>
              </div>

              {/* Schedule a Call */}
              <div className="rounded-lg border border-[#e2e8f0] p-3">
                <div className="text-[12px] font-bold text-[#0f172a]">
                  Schedule a Call
                </div>
                <div className="mb-2.5 text-[10px] text-[#64748b]">
                  Select convenient slot and preferred regional language
                </div>

                <label className="mb-1 block text-[10px] font-semibold text-[#475569]">
                  Time Slot
                </label>
                <div className="relative mb-2.5">
                  <select
                    value={timeSlot}
                    onChange={(e) => {
                      setTimeSlot(e.target.value);
                      setScheduleConfirmed(false);
                    }}
                    className="w-full appearance-none rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-[11px] font-medium text-[#0f172a] focus:border-[#0d2b6b] focus:outline-none"
                  >
                    <option>Today, 4:30 PM - 5:00 PM</option>
                    <option>Today, 6:00 PM - 6:30 PM</option>
                    <option>Tomorrow, 10:00 AM - 10:30 AM</option>
                  </select>
                  <Clock className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
                </div>

                <label className="mb-1 block text-[10px] font-semibold text-[#475569]">
                  Preferred Language
                </label>
                <div className="relative mb-3">
                  <select
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      setScheduleConfirmed(false);
                    }}
                    className="w-full appearance-none rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-[11px] font-medium text-[#0f172a] focus:border-[#0d2b6b] focus:outline-none"
                  >
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Telugu</option>
                    <option>Tamil</option>
                  </select>
                  <Globe className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
                </div>

                <button
                  onClick={() => setScheduleConfirmed(true)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#f59e0b] py-2 text-[12px] font-bold text-white transition hover:bg-[#d97706]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {scheduleConfirmed
                    ? 'Schedule Confirmed!'
                    : 'Confirm Schedule'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ================= FLOATING BACK TO HOME BUTTON ================= */}
      <a
        href="/"
        aria-label="Back to Home"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#0d2b6b] px-4 py-3 text-[13px] font-semibold text-white shadow-lg transition hover:bg-[#091f4e] hover:shadow-xl"
      >
        <ArrowLeft className="h-4 w-4" />
        <Home className="h-4 w-4" />
        <span>Back to Home</span>
      </a>

      {/* ================= NOTIFICATIONS & TASKS POP-UP MODAL (BELL ICON) ================= */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    Notifications &amp; Tasks
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    {unreadCount > 0
                      ? `${unreadCount} unread notification${
                          unreadCount > 1 ? 's' : ''
                        }`
                      : 'All caught up'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="rounded-lg border border-[#cbd5e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f1f5f9]"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setShowNotificationsModal(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] space-y-2.5 overflow-y-auto p-5">
              {notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMarkNotificationRead(item.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    item.unread
                      ? 'border-[#bfdbfe] bg-[#f0f5ff]'
                      : 'border-[#e2e8f0] bg-white hover:bg-[#f8fafc]'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      item.type === 'task'
                        ? 'bg-[#fef3c7] text-[#b45309]'
                        : item.type === 'alert'
                        ? 'bg-[#fee2e2] text-[#dc2626]'
                        : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {item.type === 'task' && (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {item.type === 'alert' && (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    {item.type === 'update' && (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#0f172a]">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-[#64748b]">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                  {item.unread && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0d2b6b]" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end border-t border-[#e2e8f0] px-5 py-3.5">
              <button
                onClick={() => setShowNotificationsModal(false)}
                className="rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ALL-INDIA CUSTOMER CARE POP-UP MODAL (HEADPHONES ICON) ================= */}
      {showCustomerCareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                  <Headphones className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    All-India Customer Care Numbers
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Toll-free regional &amp; national support helplines
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCustomerCareModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-2.5 overflow-y-auto p-5">
              {INDIA_CUSTOMER_CARE_NUMBERS.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[#0f172a]">
                      {item.region}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#475569]">
                      {item.languages} • {item.hours}
                    </div>
                    <div className="mt-1 font-mono text-[14px] font-bold text-[#0d2b6b]">
                      {item.number}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCareNumber(item.id, item.number)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f1f5f9]"
                    >
                      {copiedCareId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                    <a
                      href={`tel:${item.number.replace(/-/g, '')}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0d2b6b] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#091f4e]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end border-t border-[#e2e8f0] px-5 py-3.5">
              <button
                onClick={() => setShowCustomerCareModal(false)}
                className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= FAQ POP-UP MODAL (? ICON) ================= */}
      {showFaqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    Frequently Asked Questions
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Quick answers for common Bharat Commerce &amp; Pay queries
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFaqModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-2.5 overflow-y-auto p-5">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[13px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748b] transition-transform ${
                          isOpen ? 'rotate-180 text-[#0d2b6b]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-[12px] leading-relaxed text-[#475569]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#e2e8f0] px-5 py-3.5">
              <span className="text-[11px] text-[#64748b]">
                Still need help? Start a new support chat.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFaqModal(false)}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowFaqModal(false);
                    handleStartNewChat();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Start New Chat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= CALL AGENT POP-UP MODAL ================= */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                  <PhoneCall className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    {callInitiated
                      ? 'Call Request Confirmed'
                      : 'Call Support Agent'}
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Ticket {activeConv.ticketId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCallModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {!callInitiated ? (
                <>
                  <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0d2b6b] text-sm font-bold text-white">
                      {activeConv.agentInitials}
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#16a34a]" />
                    </div>
                    <div>
                      <div className="text-[14px] font-bold text-[#0f172a]">
                        {activeConv.agentName}
                      </div>
                      <div className="text-[11px] text-[#475569]">
                        {activeConv.agentRole} • ID: {activeConv.agentId}
                      </div>
                    </div>
                  </div>

                  <p className="mb-4 text-[13px] leading-relaxed text-[#334155]">
                    We will connect you directly with{' '}
                    <span className="font-semibold text-[#0f172a]">
                      {activeConv.agentName}
                    </span>{' '}
                    on your registered mobile number{' '}
                    <span className="font-semibold text-[#0d2b6b]">
                      {registeredMobile}
                    </span>
                    .
                  </p>

                  <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 text-[11px] font-medium text-[#15803d]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>
                      Toll-free encrypted voice bridge • Estimated wait ~1 min
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setShowCallModal(false)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmCall}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Confirm &amp; Call Now
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h4 className="text-[15px] font-bold text-[#0f172a]">
                    Connecting you to {activeConv.agentName}...
                  </h4>
                  <p className="mt-1.5 text-[12px] text-[#475569]">
                    Please keep your phone{' '}
                    <span className="font-semibold text-[#0f172a]">
                      {registeredMobile}
                    </span>{' '}
                    nearby. Your call is now active in the Live Dispatch
                    Tracker.
                  </p>
                  <button
                    onClick={() => setShowCallModal(false)}
                    className="mt-5 w-full rounded-lg bg-[#0d2b6b] py-2.5 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= END CHAT / NEW CHAT POP-UP MODAL ================= */}
      {showEndChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    chatEndedInModal
                      ? 'bg-[#dcfce7] text-[#16a34a]'
                      : 'bg-[#fef2f2] text-[#dc2626]'
                  }`}
                >
                  {chatEndedInModal ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    {chatEndedInModal ? 'Chat Ended' : 'End This Conversation?'}
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Ticket {activeConv.ticketId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEndChatModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {!chatEndedInModal ? (
                <>
                  <p className="mb-4 text-[13px] leading-relaxed text-[#334155]">
                    Are you sure you want to end your chat with{' '}
                    <span className="font-semibold text-[#0f172a]">
                      {activeConv.agentName}
                    </span>
                    ? This ticket will be marked as{' '}
                    <span className="font-semibold text-[#0f172a]">Closed</span>
                    , and you can start a new chat right after.
                  </p>

                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setShowEndChatModal(false)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmEndChat}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#dc2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#b91c1c]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      End Chat
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                    <PlusCircle className="h-6 w-6" />
                  </div>
                  <h4 className="text-[15px] font-bold text-[#0f172a]">
                    Would you like to create a new chat?
                  </h4>
                  <p className="mt-1.5 text-[12px] text-[#475569]">
                    Your previous ticket ({activeConv.ticketId}) has been
                    closed. Start a new conversation if you have another query.
                  </p>
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      onClick={() => setShowEndChatModal(false)}
                      className="w-1/2 rounded-lg border border-[#cbd5e1] bg-white py-2.5 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleStartNewChat}
                      className="inline-flex w-1/2 items-center justify-center gap-1.5 rounded-lg bg-[#0d2b6b] py-2.5 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Create New Chat
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= UPDATE PHONE POP-UP MODAL ================= */}
      {showUpdatePhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    phoneUpdated
                      ? 'bg-[#dcfce7] text-[#16a34a]'
                      : 'bg-[#eef2ff] text-[#0d2b6b]'
                  }`}
                >
                  {phoneUpdated ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Phone className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    {phoneUpdated
                      ? 'Mobile Number Updated'
                      : 'Update Phone Number'}
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Callback Tracker #TK-CALL-7734
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowUpdatePhoneModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {!phoneUpdated ? (
                <>
                  <p className="mb-3 text-[13px] leading-relaxed text-[#334155]">
                    Enter the new mobile number where you would like to receive
                    your support callback.
                  </p>

                  <label
                    htmlFor="new-phone-input"
                    className="mb-1.5 block text-[11px] font-semibold text-[#475569]"
                  >
                    New Mobile Number
                  </label>
                  <input
                    id="new-phone-input"
                    type="tel"
                    value={newPhoneInput}
                    onChange={(e) => {
                      setNewPhoneInput(e.target.value);
                      if (phoneError) setPhoneError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleConfirmUpdatePhone();
                      }
                    }}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0f172a] placeholder-[#94a3b8] focus:border-[#0d2b6b] focus:outline-none"
                    autoFocus
                  />
                  {phoneError && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#dc2626]">
                      {phoneError}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setShowUpdatePhoneModal(false)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmUpdatePhone}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save Number
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h4 className="text-[15px] font-bold text-[#0f172a]">
                    Number Updated Successfully
                  </h4>
                  <p className="mt-1.5 text-[12px] text-[#475569]">
                    Your callback will now be sent to{' '}
                    <span className="font-semibold text-[#0d2b6b]">
                      {registeredMobile}
                    </span>
                    .
                  </p>
                  <button
                    onClick={() => setShowUpdatePhoneModal(false)}
                    className="mt-5 w-full rounded-lg bg-[#0d2b6b] py-2.5 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= CANCEL REQUEST POP-UP MODAL ================= */}
      {showCancelRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    requestCancelledInModal
                      ? 'bg-[#dcfce7] text-[#16a34a]'
                      : 'bg-[#fef2f2] text-[#dc2626]'
                  }`}
                >
                  {requestCancelledInModal ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    {requestCancelledInModal
                      ? 'Request Cancelled'
                      : 'Cancel Callback Request?'}
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Callback Tracker #TK-CALL-7734
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCancelRequestModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {!requestCancelledInModal ? (
                <>
                  <p className="mb-4 text-[13px] leading-relaxed text-[#334155]">
                    Are you sure you want to cancel your callback request to{' '}
                    <span className="font-semibold text-[#0f172a]">
                      {registeredMobile}
                    </span>
                    ? Your position in the Live Dispatch Tracker queue will be
                    released.
                  </p>

                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setShowCancelRequestModal(false)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Keep Request
                    </button>
                    <button
                      onClick={handleConfirmCancelRequest}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#dc2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#b91c1c]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Yes, Cancel Request
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
                    <XCircle className="h-6 w-6" />
                  </div>
                  <h4 className="text-[15px] font-bold text-[#0f172a]">
                    Callback Request Cancelled
                  </h4>
                  <p className="mt-1.5 text-[12px] text-[#475569]">
                    Your request (#TK-CALL-7734) has been cancelled. You can
                    request a new callback anytime from the Voice &amp; Phone
                    Support panel.
                  </p>
                  <button
                    onClick={() => setShowCancelRequestModal(false)}
                    className="mt-5 w-full rounded-lg bg-[#0d2b6b] py-2.5 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= CALL NOW & NAVBAR PHONE POP-UP MODAL ================= */}
      {showCallNowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ff] text-[#0d2b6b]">
                  <PhoneCall className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    Instant Voice Call
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Authorized Voice Grievance Desk
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCallNowModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              <p className="mb-3 text-[13px] leading-relaxed text-[#334155]">
                Tap the call button below to open your phone dialpad and connect
                to our toll-free support desk (zero charges):
              </p>

              <div className="mb-4 flex items-center justify-between rounded-xl border border-[#d9e2ec] bg-[#f8fafc] px-4 py-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[#64748b]">
                    Toll-Free Number
                  </div>
                  <div className="text-[20px] font-bold tracking-wide text-[#0d2b6b]">
                    {tollFreeNumber}
                  </div>
                </div>
                <button
                  onClick={handleCopyTollFree}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0d2b6b] hover:bg-[#f1f5f9]"
                >
                  {copiedTollFree ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Number
                    </>
                  )}
                </button>
              </div>

              <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 text-[11px] font-medium text-[#15803d]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>
                  Operating Hours: 8:00 AM – 11:00 PM IST (24×7 for UPI/Card
                  fraud)
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  onClick={() => setShowCallNowModal(false)}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                >
                  Cancel
                </button>
                <a
                  href={`tel:${tollFreeNumber.replace(/-/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call {tollFreeNumber}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= REQUEST IMMEDIATE CALLBACK POP-UP MODAL ================= */}
      {showRequestCallbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-[#d9e2ec] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    callbackRequestedInModal
                      ? 'bg-[#dcfce7] text-[#16a34a]'
                      : 'bg-[#eef2ff] text-[#0d2b6b]'
                  }`}
                >
                  {callbackRequestedInModal ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <PhoneCall className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#0f172a]">
                    {callbackRequestedInModal
                      ? 'Callback Requested'
                      : 'Request Immediate Callback'}
                  </h3>
                  <p className="text-[11px] text-[#64748b]">
                    Direct callback within ~2 minutes
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRequestCallbackModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {!callbackRequestedInModal ? (
                <>
                  <p className="mb-3 text-[13px] leading-relaxed text-[#334155]">
                    Confirm your registered number or enter a new phone number
                    to receive an immediate callback from our grievance desk.
                  </p>

                  <label
                    htmlFor="callback-phone-input"
                    className="mb-1.5 block text-[11px] font-semibold text-[#475569]"
                  >
                    Phone Number for Callback
                  </label>
                  <input
                    id="callback-phone-input"
                    type="tel"
                    value={callbackPhoneInput}
                    onChange={(e) => {
                      setCallbackPhoneInput(e.target.value);
                      if (callbackPhoneError) setCallbackPhoneError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleConfirmRequestCallback();
                      }
                    }}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0f172a] placeholder-[#94a3b8] focus:border-[#0d2b6b] focus:outline-none"
                    autoFocus
                  />
                  {callbackPhoneError && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#dc2626]">
                      {callbackPhoneError}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 text-[11px] font-medium text-[#15803d]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>
                      Your number will also be updated in the Live Dispatch
                      Tracker.
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setShowRequestCallbackModal(false)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmRequestCallback}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d2b6b] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      Request Call
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h4 className="text-[15px] font-bold text-[#0f172a]">
                    Callback Request Confirmed
                  </h4>
                  <p className="mt-1.5 text-[12px] text-[#475569]">
                    We will call you shortly on{' '}
                    <span className="font-semibold text-[#0d2b6b]">
                      {registeredMobile}
                    </span>
                    . You can track the queue status in the Live Dispatch
                    Tracker.
                  </p>
                  <button
                    onClick={() => setShowRequestCallbackModal(false)}
                    className="mt-5 w-full rounded-lg bg-[#0d2b6b] py-2.5 text-[12px] font-semibold text-white hover:bg-[#091f4e]"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HelpDeskScreen;