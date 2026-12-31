import React, { useState, useMemo, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Truck,
  MapPin,
  Search,
  Wallet,
  Bell,
  Headphones,
  ShieldCheck,
  Clock,
  PiggyBank,
  PlusSquare,
  Smartphone,
  FileText,
  Shirt,
  Utensils,
  AlertTriangle,
  Shield,
  Calendar,
  ChevronDown,
  Share2,
  Phone,
  QrCode,
  RotateCcw,
  XCircle,
  CheckCircle2,
  Check,
  ArrowRight,
  Plane,
  ClipboardList,
  MessageCircle,
  Camera,
  MessageSquare,
  Send,
  Copy,
  X,
} from 'lucide-react';

export interface EkartLogisticsScreenProps {
  userName?: string;
  userInitials?: string;
  onHome?: () => void;
  onOpenPayments?: () => void;
  onOpenBillsUpi?: () => void;
  onOpenBankAccounts?: () => void;
  onOpenGiftVouchers?: () => void;
  onOpenHelpDesk?: () => void;
  onOpenProfile?: () => void;
}

type CategoryId = 'electronics' | 'documents' | 'apparel' | 'food' | 'fragile';
type ConsignmentId = 'EK-92041-IN' | 'EK-74190-DEL';

interface Consignment {
  id: ConsignmentId;
  mode: string;
  item: string;
  weight: string;
  origin: string;
  destination: string;
  etaDate: string;
  etaTime: string;
  statusBadge: string;
  steps: {
    title: string;
    time: string;
    desc: string;
    note?: string;
    state: 'done' | 'active' | 'pending';
  }[];
}

const CONSIGNMENTS: Record<ConsignmentId, Consignment> = {
  'EK-92041-IN': {
    id: 'EK-92041-IN',
    mode: 'AIR EXPRESS AWB',
    item: 'OnePlus Nord CE 4 & Accessories',
    weight: '1.2 kg',
    origin: 'Bengaluru (560038)',
    destination: 'Mumbai (400053)',
    etaDate: 'Tomorrow, 29 Oct',
    etaTime: 'by 4:00 PM',
    statusBadge: 'IN TRANSIT',
    steps: [
      {
        title: '1. Booked & Verified',
        time: '27 Oct, 10:15 AM',
        desc: 'Order placed and digital AWB #EK-92041-IN generated via Bharat SuperPay.',
        state: 'done',
      },
      {
        title: '2. Picked Up',
        time: '27 Oct, 03:45 PM',
        desc: 'Package picked up from Indiranagar Hub by Agent Ramesh K. OTP validated.',
        state: 'done',
      },
      {
        title: '3. In Transit (Active)',
        time: '28 Oct, 06:20 AM',
        desc: 'Departed Kempegowda Intl Airport Cargo Hub, Arrived at Mumbai Central Sort Center (Vashi).',
        note: 'Express Air Cargo Carrier SLA On Schedule',
        state: 'active',
      },
      {
        title: '4. Out for Delivery',
        time: 'Expected 29 Oct',
        desc: 'Will be assigned to Andheri West delivery associate with secure receiver code.',
        state: 'pending',
      },
    ],
  },
  'EK-74190-DEL': {
    id: 'EK-74190-DEL',
    mode: 'SURFACE REGULAR',
    item: 'Ayurvedic Personal Care Hamper (0.9 kg)',
    weight: '0.9 kg',
    origin: 'Jaipur (302001)',
    destination: 'Connaught Place, New Delhi (110001)',
    etaDate: '30 Oct',
    etaTime: 'by 6:00 PM',
    statusBadge: 'IN TRANSIT',
    steps: [
      {
        title: '1. Booked & Verified',
        time: '26 Oct, 02:10 PM',
        desc: 'Order placed and surface AWB #EK-74190-DEL generated via Bharat SuperPay.',
        state: 'done',
      },
      {
        title: '2. Picked Up',
        time: '26 Oct, 06:30 PM',
        desc: 'Collected from Jaipur Hub and sealed for highway transit.',
        state: 'done',
      },
      {
        title: '3. In Transit (Active)',
        time: '28 Oct, 04:05 AM',
        desc: 'Crossed Neemrana checkpoint, en route to Delhi Okhla Sort Center.',
        note: 'Surface Express Highway Corridor On Time',
        state: 'active',
      },
      {
        title: '4. Out for Delivery',
        time: 'Expected 30 Oct',
        desc: 'Will be assigned to Connaught Place associate with handover OTP.',
        state: 'pending',
      },
    ],
  },
};

const CATEGORIES: { id: CategoryId; label: string; icon: React.ReactNode; baseRate: number }[] = [
  { id: 'electronics', label: 'Electronics', icon: <Smartphone className="w-3.5 h-3.5" />, baseRate: 160 },
  { id: 'documents', label: 'Documents & Books', icon: <FileText className="w-3.5 h-3.5" />, baseRate: 90 },
  { id: 'apparel', label: 'Apparel', icon: <Shirt className="w-3.5 h-3.5" />, baseRate: 120 },
  { id: 'food', label: 'Food/Perishables', icon: <Utensils className="w-3.5 h-3.5" />, baseRate: 140 },
  { id: 'fragile', label: 'Fragile', icon: <AlertTriangle className="w-3.5 h-3.5" />, baseRate: 180 },
];

const DISPUTE_REASONS = [
  'Shipment delayed / stuck',
  'Package damaged or tampered',
  'Lost / missing consignment',
  'Wrong address / delivery issue',
] as const;

const CANCEL_REASONS = [
  'Changed my mind / no longer needed',
  'Need to update package details or address',
  'Pickup time slot does not work',
  'Booked by mistake',
] as const;

const getPickupDates = (): string[] => {
  const format = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    if (offsetDays === 0) return `Today, ${label}`;
    if (offsetDays === 1) return `Tomorrow, ${label}`;
    return label;
  };
  return [format(0), format(1), format(2)];
};

const WEIGHTS = ['0.5 kg', '1 kg', '2 kg', '5 kg', 'Custom'] as const;
const PICKUP_DATES = getPickupDates();
const WEIGHTS = ['0.5 kg', '1 kg', '2 kg', '5 kg', 'Custom'] as const;
const PICKUP_DATES = ['Today, 28 Oct', 'Tomorrow, 29 Oct', '30 Oct'] as const;
const PICKUP_SLOTS = ['09 AM - 12 PM', '01 PM - 04 PM', '05 PM - 08 PM'] as const;

export const EkartLogisticsScreen: React.FC<EkartLogisticsScreenProps> = ({
  userName = 'Rajesh S.',
  userInitials = 'RS',
  onHome,
  onOpenPayments,
  onOpenBillsUpi,
  onOpenBankAccounts,
  onOpenGiftVouchers,
  onOpenHelpDesk,
  onOpenProfile,
}) => {
  const [headerSearch, setHeaderSearch] = useState('');
  const [heroTrackId, setHeroTrackId] = useState('EK-92041-IN');
  const [activeConsignmentId, setActiveConsignmentId] = useState<ConsignmentId>('EK-92041-IN');
  const [showEwayLogs, setShowEwayLogs] = useState(false);

  // Share, Label/QR & Scan Result modal state
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [scannedOrderOpen, setScannedOrderOpen] = useState(false);

  // Booking confirmation modal & status state
  const [confirmBookingOpen, setConfirmBookingOpen] = useState(false);
  const [isPickupBooked, setIsPickupBooked] = useState(false);

  // Transit dispute modal state
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState<string>(DISPUTE_REASONS[0]);
  const [disputeNotes, setDisputeNotes] = useState('');

  // Cancel pickup modal & status state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState<string>(CANCEL_REASONS[0]);
  const [isPickupCancelled, setIsPickupCancelled] = useState(false);
  // Share & Label/QR modal state
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [labelModalOpen, setLabelModalOpen] = useState(false);

  // Header interactive state
  const [walletBalance, setWalletBalance] = useState(14250);
  const [customAmount, setCustomAmount] = useState('');
  const [walletOpen, setWalletOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [locationOpen, setLocationOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState('New Delhi 110001');

  // Refs for click-outside-to-close
  const notifRef = useRef<HTMLDivElement>(null);
  const walletRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (walletOpen && walletRef.current && !walletRef.current.contains(target)) {
        setWalletOpen(false);
      }
      if (locationOpen && locationRef.current && !locationRef.current.contains(target)) {
        setLocationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notifOpen, walletOpen, locationOpen]);

  // Pincode checker state
  const [pinInput, setPinInput] = useState('');
  const [pinChecking, setPinChecking] = useState(false);
  const [pinResult, setPinResult] = useState<{
    valid: boolean;
    area?: string;
    city?: string;
    pin: string;
    message: string;
  } | null>(null);

  // Booking form state
  const [category, setCategory] = useState<CategoryId>('electronics');
  const [weight, setWeight] = useState<string>('2 kg');
  const [dims, setDims] = useState({ l: '25', w: '18', h: '10' });
  const [declaredValue, setDeclaredValue] = useState('12500');
  const [insuranceEnabled, setInsuranceEnabled] = useState(true);
  const [pickupDate, setPickupDate] = useState<string>(PICKUP_DATES[0]);
  const [pickupDate, setPickupDate] = useState<string>('Today, 28 Oct');
  const [pickupSlot, setPickupSlot] = useState<string>('01 PM - 04 PM');

  // Delivery address state
  const [recipientName, setRecipientName] = useState('Amit Verma');
  const [recipientPhone, setRecipientPhone] = useState('98210 54321');
  const [recipientAddress, setRecipientAddress] = useState('Flat 402, Lotus Towers, Andheri West');
  const [recipientCity, setRecipientCity] = useState('Mumbai, Maharashtra');
  const [recipientPin, setRecipientPin] = useState('400053');

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Dynamic pickup label & QR payload (reflects live cancellation state)
  // Replace with backend API payload once connected
  const pickupLabelData = {
    orderId: 'EK-89421-BLR',
    hub: 'Indiranagar Central Hub',
    agent: 'Ramesh K.',
    slot: `${PICKUP_DATES[0]} • 02:30 PM – 03:30 PM`,
    status: isPickupCancelled ? 'CANCELLED' : 'PICKUP_SCHEDULED',
    qrPayload: `${window.location.origin}/?page=ekart&order=EK-89421-BLR&status=${
      isPickupCancelled ? 'CANCELLED' : 'PICKUP_SCHEDULED'
    }`,
  };

  // Handle real QR scans opening the URL with ?order=EK-89421-BLR
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('order') === pickupLabelData.orderId) {
      if (params.get('status') === 'CANCELLED') {
        setIsPickupCancelled(true);
      }
      setScannedOrderOpen(true);
    }
  }, [pickupLabelData.orderId]);

    slot: 'Today, 28 Oct • 02:30 PM – 03:30 PM',
    qrPayload: `${window.location.origin}/?page=ekart&order=EK-89421-BLR`,
  };

  const handleCheckPincode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanPin = pinInput.replace(/\D/g, '').slice(0, 6);

    if (cleanPin.length !== 6) {
      setPinResult({
        valid: false,
        pin: cleanPin,
        message: 'Enter a valid 6-digit Indian pincode.',
      });
      return;
    }

    setPinChecking(true);
    setPinResult(null);

    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
      const data = await res.json();
      const record = Array.isArray(data) ? data[0] : null;

      if (record && record.Status === 'Success' && record.PostOffice?.length > 0) {
        const po = record.PostOffice[0];
        const areaName = po.Name;
        const cityName = po.District || po.State;
        const formatted = `${cityName} ${cleanPin}`;

        setPinResult({
          valid: true,
          area: areaName,
          city: cityName,
          pin: cleanPin,
          message: `Delivery available • ${areaName}, ${cityName}`,
        });
        setDeliveryLocation(formatted);
        showToast(`Deliverable to ${areaName}, ${cityName} (${cleanPin})`);
      } else {
        setPinResult({
          valid: false,
          pin: cleanPin,
          message: 'Pincode not found or currently not serviceable.',
        });
      }
    } catch {
      const fallback: Record<string, { area: string; city: string }> = {
        '110001': { area: 'Connaught Place', city: 'New Delhi' },
        '560038': { area: 'Indiranagar', city: 'Bengaluru' },
        '400053': { area: 'Andheri West', city: 'Mumbai' },
        '500081': { area: 'Madhapur', city: 'Hyderabad' },
      };
      const match = fallback[cleanPin];
      if (match) {
        setPinResult({
          valid: true,
          area: match.area,
          city: match.city,
          pin: cleanPin,
          message: `Delivery available • ${match.area}, ${match.city}`,
        });
        setDeliveryLocation(`${match.city} ${cleanPin}`);
        showToast(`Deliverable to ${match.area}, ${match.city} (${cleanPin})`);
      } else {
        setPinResult({
          valid: false,
          pin: cleanPin,
          message: 'Could not verify pincode right now. Check connection.',
        });
      }
    } finally {
      setPinChecking(false);
    }
  };

  const handleAddCustomAmount = (e?: React.FormEvent) => {
    e?.preventDefault();
    const num = Number(customAmount);
    if (!num || num <= 0) {
      showToast('Please enter a valid amount greater than ₹0');
      return;
    }
    setWalletBalance((b) => b + num);
    setCustomAmount('');
    showToast(`₹${num.toLocaleString('en-IN')} added to wallet`);
  };

  const activeConsignment = CONSIGNMENTS[activeConsignmentId];
  const otherConsignmentId: ConsignmentId =
    activeConsignmentId === 'EK-92041-IN' ? 'EK-74190-DEL' : 'EK-92041-IN';
  const otherConsignment = CONSIGNMENTS[otherConsignmentId];

  const trackingUrl = `${window.location.origin}/?page=ekart&track=${activeConsignment.id}`;
  const shareMessage = `Track my E-Kart shipment #${activeConsignment.id} (${activeConsignment.item}) live: ${trackingUrl}`;

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setShareOpen(false);
  };

  const handleShareInstagram = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
    showToast('Link copied! Paste it in Instagram DM or Story.');
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
    setShareOpen(false);
  };

  const handleShareSMS = () => {
    const url = `sms:?&body=${encodeURIComponent(shareMessage)}`;
    window.location.href = url;
    setShareOpen(false);
  };

  const handleShareTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(trackingUrl)}&text=${encodeURIComponent(
      `Track my E-Kart shipment #${activeConsignment.id} (${activeConsignment.item}) live`
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setShareOpen(false);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      showToast(`Tracking link copied for #${activeConsignment.id}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy link automatically');
    }
  };

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    setDisputeModalOpen(false);
    setDisputeNotes('');
    showToast(`Dispute ticket raised for #${activeConsignment.id} (${disputeReason})`);
  };

  const handleConfirmCancelPickup = (e: React.FormEvent) => {
    e.preventDefault();
    setCancelModalOpen(false);
    setIsPickupCancelled(true);
    showToast(`Pickup #${pickupLabelData.orderId} cancelled (${cancelReason})`);
  };

  const pricing = useMemo(() => {
    const catObj = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
    const weightAdd =
      weight === '0.5 kg' ? -40 : weight === '1 kg' ? -20 : weight === '2 kg' ? 0 : weight === '5 kg' ? 120 : 60;
    const base = Math.max(60, catObj.baseRate + weightAdd);
    const expressAdd = 80;
    const insurance = insuranceEnabled ? 20 : 0;
    const subtotal = base + expressAdd + insurance;
    const gst = +(subtotal * 0.18).toFixed(2);
    const promo = 40;
    const total = +(subtotal + gst - promo).toFixed(2);
    const beforeDiscount = +(subtotal + gst).toFixed(2);
    return { base, expressAdd, insurance, gst, promo, total, beforeDiscount };
  }, [category, weight, insuranceEnabled]);

  const handleTrack = (idToTrack: string) => {
    const cleaned = idToTrack.trim().toUpperCase().replace(/^#/, '');
    if (cleaned === 'EK-92041-IN' || cleaned === 'EK-74190-DEL') {
      setActiveConsignmentId(cleaned);
      setHeroTrackId(cleaned);
      showToast(`Showing live tracking for #${cleaned}`);
    } else {
      showToast(`Tracking ID "${cleaned || 'empty'}" not found. Try EK-92041-IN or EK-74190-DEL.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 font-sans">
      {/* Toast Notification — positioned above the floating Back to Home button */}
      {toast && (
        <div className="fixed bottom-20 right-5 z-[60] bg-[#001B50] text-white text-sm px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#001B50] text-white text-sm px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#61F387]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand (redirects to Home) */}
          <button
            type="button"
            onClick={() => onHome?.()}
            className="flex items-center gap-3 shrink-0 text-left hover:opacity-90 transition focus:outline-none focus-visible:outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-[#00246B] text-white flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-[#00246B] text-base">Bharat Commerce & Pay</div>
              <div className="text-[10px] font-semibold tracking-wide text-[#9C6500] uppercase">
                Government & NPCI Integrated
              </div>
            </div>
          </button>

          {/* Deliver to Dropdown with Pincode Checker */}
          <div ref={locationRef} className="relative hidden md:block shrink-0">
            <button
              type="button"
              onClick={() => {
                setLocationOpen((v) => !v);
                setWalletOpen(false);
                setNotifOpen(false);
              }}
              className="flex items-center gap-1.5 bg-[#EBF0F9] text-[#00246B] text-xs font-medium px-3 py-2 rounded-lg hover:bg-blue-100 transition focus:outline-none focus-visible:outline-none"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Deliver to</span>
              <strong className="font-semibold">{deliveryLocation}</strong>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {locationOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50 space-y-3">
                {/* Pincode Checker Form */}
                <form onSubmit={handleCheckPincode} className="space-y-2">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Check Delivery Pincode
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      autoFocus
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (pinResult) setPinResult(null);
                      }}
                      placeholder="Enter 6-digit pincode"
                      className="flex-1 min-w-0 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#00246B]"
                    />
                    <button
                      type="submit"
                      disabled={pinChecking}
                      className="bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 transition"
                    >
                      {pinChecking ? 'Checking...' : 'Check'}
                    </button>
                  </div>

                  {pinResult && (
                    <div
                      className={`text-[11px] font-medium px-2.5 py-2 rounded-lg border ${
                        pinResult.valid
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {pinResult.message}
                    </div>
                  )}
                </form>

                {/* Existing Quick Select Locations */}
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <div className="px-1 py-0.5 text-[10px] font-bold uppercase text-slate-400">
                    Select Delivery Location
                  </div>
                  {['New Delhi 110001', 'Bengaluru 560038', 'Mumbai 400053', 'Hyderabad 500081'].map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setDeliveryLocation(loc);
                        setLocationOpen(false);
                        setPinResult(null);
                        setPinInput('');
                        showToast(`Delivery location updated to ${loc}`);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition ${
                        deliveryLocation === loc
                          ? 'bg-[#EBF0F9] text-[#00246B] font-semibold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTrack(headerSearch || heroTrackId);
            }}
            className="flex-1 max-w-sm flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden"
          >
            <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
            <input
              type="text"
              autoFocus
              value={headerSearch}
              onChange={(e) => setHeaderSearch(e.target.value)}
              placeholder="Search track"
              className="w-full px-2.5 py-1.5 text-sm outline-none border-0 focus:outline-none focus:ring-0 bg-transparent"
            />
            <button
              type="submit"
              className="bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold px-4 py-2 transition shrink-0 focus:outline-none focus-visible:outline-none"
            >
              Track
            </button>
          </form>

          {/* Wallet + Notifications + Help Desk + Profile */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Wallet Popover */}
            <div ref={walletRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setWalletOpen((v) => !v);
                  setNotifOpen(false);
                  setLocationOpen(false);
                }}
                className="flex items-center gap-2 border border-slate-200 bg-[#F8FAFF] hover:border-[#00246B]/40 rounded-lg px-3 py-1.5 transition focus:outline-none focus-visible:outline-none"
              >
                <Wallet className="w-4 h-4 text-[#9C6500]" />
                <div className="leading-none text-left">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">Wallet Balance</div>
                  <div className="text-sm font-bold text-slate-900">
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </div>
                </div>
              </button>

              {walletOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 z-50 space-y-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">Bharat Pay Wallet</div>
                    <div className="text-lg font-extrabold text-[#00246B]">
                      ₹{walletBalance.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {/* Quick Add Chips */}
                  <div className="flex gap-2">
                    {[500, 1000, 2000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setWalletBalance((b) => b + amt);
                          showToast(`₹${amt.toLocaleString('en-IN')} added to wallet`);
                        }}
                        className="flex-1 text-xs font-semibold bg-[#EBF0F9] text-[#00246B] py-1.5 rounded-lg hover:bg-blue-100 transition"
                      >
                        + ₹{amt}
                      </button>
                    ))}
                  </div>

                  {/* Custom Amount Input + Enter Key Support */}
                  <form onSubmit={handleAddCustomAmount} className="flex items-center gap-2">
                    <div className="flex-1 flex items-center border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
                      <span className="text-xs font-semibold text-slate-500 mr-1">₹</span>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        autoFocus
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="w-full text-xs font-semibold text-slate-900 outline-none border-0 focus:outline-none focus:ring-0 bg-transparent"
                      />
                    </div>
                    <button
                      type="submit"
                      className="text-xs font-semibold bg-[#00246B] text-white px-3.5 py-1.5 rounded-lg hover:bg-[#001B50] transition shrink-0"
                    >
                      Add
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setWalletOpen(false);
                      onOpenPayments?.();
                    }}
                    className="w-full text-xs font-semibold border border-slate-200 text-[#00246B] py-2 rounded-lg hover:bg-[#F8FAFF] transition"
                  >
                    Open Wallet & Payments
                  </button>
                </div>
              )}
            </div>

            {/* Notifications Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setWalletOpen(false);
                  setLocationOpen(false);
                }}
                className="relative p-1.5 text-slate-600 hover:text-[#00246B] transition focus:outline-none focus-visible:outline-none"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setUnreadCount(0);
                          showToast('All notifications marked as read');
                        }}
                        className="text-[11px] font-semibold text-[#00246B] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2 rounded-lg bg-[#F8FAFF] border border-slate-100">
                      <div className="font-semibold text-slate-800">#EK-92041-IN Arrived in Mumbai</div>
                      <div className="text-[11px] text-slate-500">Out for delivery expected tomorrow</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8FAFF] border border-slate-100">
                      <div className="font-semibold text-slate-800">Pickup Agent Assigned</div>
                      <div className="text-[11px] text-slate-500">Ramesh K. scheduled for 02:30 PM</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Help Desk */}
            <button
              type="button"
              onClick={() => {
                setWalletOpen(false);
                setNotifOpen(false);
                onOpenHelpDesk?.();
              }}
              className="p-1.5 text-slate-600 hover:text-[#00246B] transition focus:outline-none focus-visible:outline-none"
              aria-label="Help Desk"
              title="Open Help Desk"
            >
              <Headphones className="w-5 h-5" />
            </button>

            {/* Profile */}
            <button
              type="button"
              onClick={() => onOpenProfile?.()}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 text-left hover:opacity-90 transition focus:outline-none focus-visible:outline-none"
            >
              <div className="w-8 h-8 rounded-full bg-[#EBF0F9] text-[#00246B] font-bold text-xs flex items-center justify-center">
                {userInitials}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-900">Namaste, {userName}</div>
                <div className="text-[10px] font-semibold text-[#9C6500]">RuPay Elite Verified</div>
              </div>
            </button>
          </div>
        </div>

        {/* Sub-nav */}
        <nav className="max-w-7xl mx-auto px-4 lg:px-6 flex items-center gap-6 overflow-x-auto text-sm border-t border-slate-100">
          {[
            { label: 'Home', action: onHome },
            { label: 'E-Commerce', action: onHome },
            { label: 'Services', action: onOpenBillsUpi },
            { label: 'Financial Services', action: onOpenBankAccounts },
            { label: 'Gift Cards', action: onOpenGiftVouchers },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => item.action?.()}
              className="py-2.5 text-slate-600 hover:text-[#00246B] whitespace-nowrap font-medium border-b-2 border-transparent hover:border-[#00246B] transition focus:outline-none focus-visible:outline-none"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="py-2.5 text-[#00246B] font-semibold whitespace-nowrap border-b-2 border-[#00246B] flex items-center gap-1.5 focus:outline-none focus-visible:outline-none"
          >
            <span>E-Kart</span>
            <span className="text-[10px] font-bold bg-[#FBBF24] text-[#001B50] px-1.5 py-0.5 rounded-full">
              Hub
            </span>
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 lg:px-6 py-4 space-y-5">
        {/* Hero Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-[#EBF0F9] text-[#00246B] text-[11px] font-semibold px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Pan-India Express SLAs • 19,000+ Pincodes Covered
              </div>
              <h1 className="text-2xl lg:text-[28px] font-bold text-[#00246B] tracking-tight">
                E-Kart Express Logistics
              </h1>
              <p className="text-sm text-slate-600 max-w-xl">
                Fast, insured doorstep parcel pickup and pan-India delivery with real-time GPS tracking and instant
                GST e-way bill generation.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTrack(heroTrackId);
              }}
              className="flex items-center border border-slate-300 rounded-xl p-1 bg-white shadow-xs w-full lg:w-auto"
            >
              <input
                type="text"
                value={heroTrackId}
                onChange={(e) => setHeroTrackId(e.target.value)}
                className="px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:outline-none w-full lg:w-44"
                placeholder="Enter AWB ID"
              />
              <button
                type="submit"
                className="bg-[#00246B] hover:bg-[#001B50] text-white text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 shrink-0 transition"
              >
                <span>Track Shipment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF0F9] text-[#00246B] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">Pickup Scheduled</div>
                <div className="text-base font-bold text-slate-900">1 Active Today</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF0F9] text-[#00246B] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">In-Transit Deliveries</div>
                <div className="text-base font-bold text-slate-900">2 Consignments</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#9C6500] flex items-center justify-center shrink-0">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">SuperPay Logistics Savings</div>
                <div className="text-base font-bold text-[#9C6500]">₹450 Saved</div>
              </div>
            </div>
          </div>
        </section>

        {/* Two Column Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Booking + Manage Pickups */}
          <div className="lg:col-span-7 space-y-5">
            {/* Book a New Courier / Parcel */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-[#00246B] font-bold text-lg">
                  <PlusSquare className="w-5 h-5" />
                  <h2>Book a New Courier / Parcel</h2>
                </div>
                <span className="bg-[#EBF0F9] text-[#00246B] text-[11px] font-semibold px-3 py-1 rounded-full">
                  Standard & Air Express
                </span>
              </div>

              {/* 1. Package Category */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                  1. Package Category
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full border transition ${
                          active
                            ? 'bg-[#00246B] text-white border-[#00246B]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-[#00246B]'
                        }`}
                      >
                        {cat.icon}
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight & Dimensions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                    Package Weight
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {WEIGHTS.map((w) => {
                      const active = weight === w;
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setWeight(w)}
                          className={`text-xs font-semibold px-3 py-2 rounded-lg border transition ${
                            active
                              ? 'bg-[#EBF0F9] text-[#00246B] border-[#00246B] border-2'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {w}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                    Dimensions (L × W × H cm)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={dims.l}
                      onChange={(e) => setDims({ ...dims, l: e.target.value })}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-xs text-center font-medium outline-none focus:border-[#00246B]"
                    />
                    <input
                      type="text"
                      value={dims.w}
                      onChange={(e) => setDims({ ...dims, w: e.target.value })}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-xs text-center font-medium outline-none focus:border-[#00246B]"
                    />
                    <input
                      type="text"
                      value={dims.h}
                      onChange={(e) => setDims({ ...dims, h: e.target.value })}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-xs text-center font-medium outline-none focus:border-[#00246B]"
                    />
                  </div>
                </div>
              </div>

              {/* Declared Value & Insurance */}
              <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    Declared Package Value (₹)
                  </label>
                  <div className="flex items-center bg-white border border-slate-300 rounded-lg px-3 py-1.5 w-44">
                    <span className="text-slate-500 text-sm mr-1.5">₹</span>
                    <input
                      type="text"
                      value={declaredValue}
                      onChange={(e) => setDeclaredValue(e.target.value)}
                      className="w-full text-sm font-semibold outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setInsuranceEnabled((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition flex items-center ${
                      insuranceEnabled ? 'bg-[#00246B] justify-end' : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 bg-white rounded-full shadow-xs" />
                  </button>
                  <div className="leading-tight">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      Transit Insurance Cover
                      <Shield className="w-3.5 h-3.5 text-[#9C6500]" />
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Covers full value against theft/damage (₹20)
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Pickup & 3. Delivery Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Pickup Address */}
                <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#00246B] flex items-center gap-1 uppercase">
                      <MapPin className="w-3.5 h-3.5" /> 2. Pickup Address
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast('Add new pickup address modal opened')}
                      className="text-[#00246B] font-semibold hover:underline"
                    >
                      + Add New
                    </button>
                  </div>
                  <div className="border border-[#00246B]/30 bg-[#F8FAFF] rounded-lg p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Home - Indiranagar</span>
                      <span className="bg-[#EBF0F9] text-[#00246B] text-[10px] font-bold px-2 py-0.5 rounded">
                        Default
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">
                      #48, 12th Main, HAL 2nd Stage, Bengaluru, Karnataka
                    </p>
                    <p className="text-xs font-bold text-slate-900">Pincode: 560038</p>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>
                      Contact: <strong className="text-slate-900">Rajesh Sharma</strong>
                    </div>
                    <div>
                      Phone: <strong className="text-slate-900">+91 98765 43210</strong>
                    </div>
                  </div>
                </div>

                {/* Delivery Address */}
                <div className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[#00246B] text-xs flex items-center gap-1 uppercase">
                      <MapPin className="w-3.5 h-3.5 shrink-0" /> 3. Delivery Address
                    </span>
                    <span className="bg-[#61F387] text-[#053b16] text-[10px] font-bold px-2 py-1 rounded-md leading-tight flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      Serviceable: Express 24–48 Hrs
                    </span>
                  </div>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#00246B]"
                    placeholder="Recipient Name"
                  />
                  <div className="flex w-full border border-slate-300 rounded-lg overflow-hidden focus-within:border-[#00246B]">
                    <span className="bg-slate-50 text-slate-600 text-xs font-semibold px-2.5 py-1.5 border-r border-slate-300 shrink-0">
                      +91
                    </span>
                    <input
                      type="text"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs outline-none min-w-0"
                    />
                  </div>
                  <input
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#00246B]"
                    placeholder="Street Address"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={recipientCity}
                      onChange={(e) => setRecipientCity(e.target.value)}
                      className="col-span-2 w-full min-w-0 border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#00246B]"
                      placeholder="City, State"
                    />
                    <input
                      type="text"
                      value={recipientPin}
                      onChange={(e) => setRecipientPin(e.target.value)}
                      className="col-span-1 w-full min-w-0 border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-[#00246B] text-center outline-none focus:border-[#00246B]"
                      placeholder="Pincode"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Select Pickup Date & Window */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                  4. Select Pickup Date & Window
                </div>
                <div className="flex flex-wrap gap-2">
                  {PICKUP_DATES.map((d) => {
                    const active = pickupDate === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPickupDate(d)}
                        className={`text-xs font-semibold px-3 py-2 rounded-lg border transition ${
                          active
                            ? 'bg-[#EBF0F9] text-[#00246B] border-[#00246B] border-2'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                  {PICKUP_SLOTS.map((s) => {
                    const active = pickupSlot === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setPickupSlot(s)}
                        className={`text-xs font-semibold px-3 py-2 rounded-lg border transition ${
                          active
                            ? 'bg-[#00246B] text-white border-[#00246B]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fare & Charges Breakdown */}
              <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-900">Fare & Charges Breakdown</span>
                  <span className="text-[11px] text-slate-500">Includes Pan-India GST 18%</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Base Courier Charge (up to {weight})</span>
                    <span className="font-semibold text-slate-900">₹{pricing.base.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Express Air Shipping Add-on</span>
                    <span className="font-semibold text-slate-900">₹{pricing.expressAdd.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Transit Cover Insurance (Declared ₹{Number(declaredValue || 0).toLocaleString('en-IN')})
                    </span>
                    <span className="font-semibold text-slate-900">₹{pricing.insurance.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">CGST (9%) + SGST (9%)</span>
                    <span className="font-semibold text-slate-900">₹{pricing.gst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#9C6500] font-semibold">
                    <span>E-Kart Promo Discount (SUPERPAY50)</span>
                    <span>-₹{pricing.promo.toFixed(2)}</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Total Payable</div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#00246B]">
                        ₹{pricing.total.toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        ₹{pricing.beforeDiscount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isPickupBooked}
                    onClick={() => setConfirmBookingOpen(true)}
                    className={`w-full sm:w-auto justify-center whitespace-nowrap text-sm font-semibold px-5 py-3 rounded-xl flex items-center gap-2 transition ${
                      isPickupBooked
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-[#00246B] hover:bg-[#001B50] text-white'
                    }`}
                  >
                    {isPickupBooked ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Pickup Scheduled</span>
                      </>
                    ) : (
                      <>
                        <span>Book & Schedule Pickup</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </>
                    )}
                    onClick={() =>
                      showToast(`Pickup scheduled for ${pickupDate} (${pickupSlot}) • ₹${pricing.total.toFixed(2)}`)
                    }
                    className="bg-[#00246B] hover:bg-[#001B50] text-white text-sm font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition"
                  >
                    <span>Book & Schedule Pickup</span>
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Manage Pick-up Services */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-[#00246B] font-bold text-lg">
                  <Calendar className="w-5 h-5" />
                  <h2>Manage Pick-up Services</h2>
                </div>
                <span className="text-xs text-slate-500 font-medium">Assigned E-Kart Associates</span>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#00246B]">Order #EK-89421-BLR</span>
                      {isPickupCancelled ? (
                        <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          Pickup Cancelled
                        </span>
                      ) : (
                        <span className="bg-[#FEF3C7] text-[#9C6500] text-[10px] font-bold px-2 py-0.5 rounded">
                          Pickup In Progress
                        </span>
                      )}
                      <span className="bg-[#FEF3C7] text-[#9C6500] text-[10px] font-bold px-2 py-0.5 rounded">
                        Pickup In Progress
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Office Laptops & Documents • 1.8 kg (2 items enclosed)
                    </p>
                  </div>
                  <div className="text-left sm:text-right text-xs">
                    <div className="text-slate-500">Indiranagar Central Hub</div>
                    <div className="font-bold text-slate-900">{PICKUP_DATES[0]}</div>
                    <div className="font-bold text-slate-900">Today, 28 Oct</div>
                  </div>
                </div>

                <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#EBF0F9] text-[#00246B] font-bold text-xs flex items-center justify-center shrink-0">
                      RK
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">Ramesh K.</span>
                        <span className="bg-[#61F387] text-[#053b16] text-[10px] font-bold px-2 py-0.5 rounded">
                          Verified E-Kart Hero ★ 4.9
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        Scheduled for Today: <strong className="text-slate-900">02:30 PM – 03:30 PM</strong>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPickupCancelled}
                      onClick={() => showToast('Calling E-Kart Hero Ramesh K...')}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                        isPickupCancelled
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white border-slate-300 text-[#00246B] hover:bg-slate-50'
                      }`}
                      onClick={() => showToast('Calling E-Kart Hero Ramesh K...')}
                      className="flex items-center gap-1.5 bg-white border border-slate-300 text-[#00246B] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Agent
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabelModalOpen(true)}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition focus:outline-none focus-visible:outline-none ${
                        isPickupCancelled
                          ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5" />{' '}
                      {isPickupCancelled ? 'View Cancelled QR' : 'Print Label & QR'}
                      className="flex items-center gap-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 focus:outline-none focus-visible:outline-none"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Print Label & QR
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isPickupCancelled}
                      onClick={() => showToast('Reschedule pickup slot modal opened')}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                        isPickupCancelled
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-[#EBF0F9] border-blue-200 text-[#00246B] hover:bg-blue-100'
                      }`}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => showToast('Reschedule pickup slot modal opened')}
                      className="flex items-center gap-1.5 bg-[#EBF0F9] text-[#00246B] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-100"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reschedule Pickup
                    </button>
                    <button
                      type="button"
                      disabled={isPickupCancelled}
                      onClick={() => setCancelModalOpen(true)}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition focus:outline-none focus-visible:outline-none ${
                        isPickupCancelled
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" /> {isPickupCancelled ? 'Cancelled' : 'Cancel Pickup'}
                      onClick={() => showToast('Pickup cancellation requested')}
                      className="flex items-center gap-1.5 text-red-600 text-xs font-semibold hover:underline"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel Pickup
                    </button>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    OTP verification required during handover
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Live Tracking + Another Consignment + Protection */}
          <div className="lg:col-span-5 space-y-5">
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-[#00246B] font-bold text-lg">
                  <MapPin className="w-5 h-5" />
                  <h2>Live Order Tracking</h2>
                </div>
                <span className="bg-[#61F387] text-[#053b16] text-[10px] font-bold px-2.5 py-1 rounded-full">
                  ● {activeConsignment.statusBadge}
                </span>
              </div>

              {/* AWB Summary Box */}
              <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                      {activeConsignment.mode}
                    </div>
                    <div className="text-lg font-extrabold text-slate-900">#{activeConsignment.id}</div>
                    <div className="text-xs text-slate-600">{activeConsignment.item}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 font-medium">Estimated Delivery</div>
                    <div className="text-sm font-bold text-[#00246B]">{activeConsignment.etaDate}</div>
                    <div className="text-[11px] font-semibold text-slate-700">{activeConsignment.etaTime}</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span>{activeConsignment.origin}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#00246B]" />
                  <span>{activeConsignment.destination}</span>
                </div>
              </div>

              {/* Timeline */}
              <div className="relative pl-6 space-y-4">
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-200" />
                {activeConsignment.steps.map((step, idx) => (
                  <div key={idx} className="relative">
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                        step.state === 'done'
                          ? 'bg-[#00246B] text-white'
                          : step.state === 'active'
                          ? 'bg-[#00246B] text-white ring-4 ring-[#EBF0F9]'
                          : 'bg-slate-100 text-slate-400 border border-slate-300'
                      }`}
                    >
                      {step.state === 'done' ? (
                        <Check className="w-3 h-3" />
                      ) : step.state === 'active' ? (
                        <Truck className="w-3 h-3" />
                      ) : (
                        <MapPin className="w-3 h-3" />
                      )}
                    </div>

                    {step.state === 'active' ? (
                      <div className="bg-[#EBF0F9]/70 border border-[#00246B]/30 rounded-xl p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#00246B]">{step.title}</span>
                          <span className="text-[11px] font-semibold text-[#00246B]">{step.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 leading-snug">{step.desc}</p>
                        {step.note && (
                          <div className="text-[10px] font-bold text-[#9C6500] flex items-center gap-1 pt-0.5">
                            <Plane className="w-3 h-3" /> {step.note}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold ${
                              step.state === 'pending' ? 'text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {step.title}
                          </span>
                          <span className="text-[11px] text-slate-500">{step.time}</span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            step.state === 'pending' ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          {step.desc}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Detailed Tracking Accordion */}
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEwayLogs((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-bold text-[#00246B] py-1 focus:outline-none focus-visible:outline-none"
                >
                  <span className="flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4" /> Detailed Tracking & E-Way Bill Logs
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showEwayLogs ? 'rotate-180' : ''}`}
                  />
                </button>
                {showEwayLogs && (
                  <div className="mt-2 bg-[#F8FAFF] border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 space-y-1">
                    <div>
                      <strong className="text-slate-900">E-Way Bill No:</strong> EWB-2901-8843-1120
                    </div>
                    <div>
                      <strong className="text-slate-900">HSN Code:</strong> 8517 (Telecom & Electronics)
                    </div>
                    <div>
                      <strong className="text-slate-900">Last Scan:</strong> Automated Gate #4, Mumbai Sort Hub
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="relative flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-[#00246B] text-xs font-semibold px-3 py-2 rounded-lg transition focus:outline-none focus-visible:outline-none"
              <div className="relative flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-[#00246B] text-xs font-semibold px-3 py-2 rounded-lg focus:outline-none focus-visible:outline-none"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share Live Tracking Link
                </button>
                <button
                  type="button"
                  onClick={() => setDisputeModalOpen(true)}
                  className="flex items-center gap-1.5 border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 text-xs font-semibold px-3 py-2 rounded-lg transition focus:outline-none focus-visible:outline-none"
                  onClick={() => showToast('Transit dispute ticket initialized')}
                  className="flex items-center gap-1 text-red-600 text-xs font-semibold hover:underline focus:outline-none focus-visible:outline-none"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Raise Transit Dispute
                </button>
              </div>
            </section>

            {/* Another Consignment */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">Another Consignment in Transit</h3>
                <span className="text-[11px] font-bold text-[#00246B]">2 of 2</span>
              </div>
              <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#00246B]">#{otherConsignment.id}</span>
                    <span className="bg-[#EBF0F9] text-[#00246B] text-[10px] font-bold px-2 py-0.5 rounded">
                      {otherConsignment.mode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 truncate">{otherConsignment.item}</p>
                  <p className="text-[11px] text-slate-500">
                    To: {otherConsignment.destination} • Expected: {otherConsignment.etaDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveConsignmentId(otherConsignmentId);
                    setHeroTrackId(otherConsignmentId);
                    showToast(`Switched tracking to #${otherConsignmentId}`);
                  }}
                  className="bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold px-4 py-2 rounded-lg shrink-0"
                >
                  View
                </button>
              </div>
            </section>

            {/* 100% Loss & Damage Protection */}
            <section className="bg-[#F8FAFF] border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#61F387] text-[#053b16] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-900">100% Loss & Damage Protection</div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Every parcel booked through Bharat Commerce & Pay is backed by standard regulatory insurance
                  under Carriage by Road Act, 2007.
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#00246B]">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" /> 1800-123-4567 (Toll-Free)
                  </span>
                  <button
                    type="button"
                    onClick={() => showToast('Opening Transit SLAs document...')}
                    className="hover:underline"
                  >
                    Read Transit SLAs
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Share Live Tracking Modal */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#00246B]">Share Live Tracking</h3>
                <p className="text-[11px] text-slate-500">Order #{activeConsignment.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close share modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* App Icons Grid */}
            <div className="grid grid-cols-4 gap-3 text-center">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-emerald-50 transition"
              >
                <span className="w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleShareInstagram}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-pink-50 transition"
              >
                <span className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Instagram</span>
              </button>

              <button
                type="button"
                onClick={handleShareSMS}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-blue-50 transition"
              >
                <span className="w-11 h-11 rounded-full bg-blue-500 text-white flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Messages</span>
              </button>

              <button
                type="button"
                onClick={handleShareTelegram}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-sky-50 transition"
              >
                <span className="w-11 h-11 rounded-full bg-sky-500 text-white flex items-center justify-center">
                  <Send className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Telegram</span>
              </button>
            </div>

            {/* Copy Link Box */}
            <div className="flex items-center gap-2 bg-[#F8FAFF] border border-slate-200 rounded-xl p-2">
              <input
                type="text"
                readOnly
                value={trackingUrl}
                className="flex-1 text-[11px] text-slate-700 bg-transparent outline-none border-0 truncate px-1"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Label & QR Modal */}
      {labelModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setLabelModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#00246B]">Shipping Label & QR</h3>
                <p className="text-[11px] text-slate-500">Order #{pickupLabelData.orderId}</p>
              </div>
              <button
                type="button"
                onClick={() => setLabelModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close label modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isPickupCancelled && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-3 py-2 rounded-lg text-center">
                CANCELLED — Do not hand over this parcel
              </div>
            )}

            {/* Scannable QR */}
            <div className="flex flex-col items-center bg-[#F8FAFF] border border-slate-200 rounded-xl p-4 space-y-3">
              <div
                className={`bg-white p-3 rounded-xl border border-slate-200 ${
                  isPickupCancelled ? 'opacity-60' : ''
                }`}
              >
            {/* Scannable QR */}
            <div className="flex flex-col items-center bg-[#F8FAFF] border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <QRCodeSVG value={pickupLabelData.qrPayload} size={150} level="M" />
              </div>
              <div className="text-center space-y-0.5">
                <div className="text-xs font-bold text-[#00246B]">{pickupLabelData.hub}</div>
                <div className="text-[11px] text-slate-600">{pickupLabelData.slot}</div>
                <div
                  className={`text-[10px] font-semibold ${
                    isPickupCancelled ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  Live Status: {isPickupCancelled ? 'Pickup Cancelled' : 'Pickup Scheduled'}
                <div className="text-[10px] font-semibold text-amber-700">
                  Demo QR • Will sync with backend AWB & OTP
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLabelModalOpen(false);
                  setScannedOrderOpen(true);
                }}
                className="flex-1 border border-slate-300 text-[#00246B] hover:bg-slate-50 text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Simulate Scan
              </button>
              <button
                type="button"
                disabled={isPickupCancelled}
                onClick={() => window.print()}
                className={`flex-1 text-xs font-semibold py-2.5 rounded-xl transition ${
                  isPickupCancelled
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-[#00246B] hover:bg-[#001B50] text-white'
                }`}
              >
                Print Label
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scanned QR Live Order Status Modal */}
      {scannedOrderOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setScannedOrderOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#00246B]">QR Scan Result</h3>
                <p className="text-[11px] text-slate-500">Order #{pickupLabelData.orderId}</p>
              </div>
              <button
                type="button"
                onClick={() => setScannedOrderOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close scan result"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-xl border p-3.5 text-center space-y-1 ${
                isPickupCancelled
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <div className="text-xs font-extrabold uppercase tracking-wide">
                {isPickupCancelled ? 'Pickup Cancelled' : 'Pickup In Progress'}
              </div>
              <div className="text-[11px]">
                {isPickupCancelled
                  ? `Reason: ${cancelReason}`
                  : `Agent ${pickupLabelData.agent} is assigned for pickup.`}
              </div>
            </div>

            <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Hub</span>
                <span className="font-semibold text-slate-900">{pickupLabelData.hub}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pickup Slot</span>
                <span className="font-semibold text-slate-900">{pickupLabelData.slot}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Assigned Agent</span>
                <span className="font-semibold text-slate-900">{pickupLabelData.agent}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setScannedOrderOpen(false)}
              className="w-full bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold py-2.5 rounded-xl transition"
            >
              Close
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold py-2.5 rounded-xl transition"
            >
              Print Label
            </button>
          </div>
        </div>
      )}

      {/* Confirm Pickup Booking Modal */}
      {confirmBookingOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setConfirmBookingOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#00246B]">Confirm Pickup Booking</h3>
                <p className="text-[11px] text-slate-500">Review details before scheduling</p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmBookingOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close confirm modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F8FAFF] border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Recipient</span>
                <span className="font-semibold text-slate-900 text-right">{recipientName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Delivery To</span>
                <span className="font-semibold text-slate-900 text-right">
                  {recipientCity} ({recipientPin})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pickup Slot</span>
                <span className="font-semibold text-slate-900 text-right">
                  {pickupDate} • {pickupSlot}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between gap-2">
                <span className="font-bold text-slate-700">Total Payable</span>
                <span className="font-extrabold text-[#00246B]">₹{pricing.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmBookingOpen(false)}
                className="flex-1 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmBookingOpen(false);
                  setIsPickupBooked(true);
                  showToast(
                    `Pickup scheduled for ${pickupDate} (${pickupSlot}) • ₹${pricing.total.toFixed(2)}`
                  );
                }}
                className="flex-1 bg-[#00246B] hover:bg-[#001B50] text-white text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Confirm & Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Raise Transit Dispute Modal */}
      {disputeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setDisputeModalOpen(false)}
        >
          <form
            onSubmit={handleSubmitDispute}
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-red-600 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Raise Transit Dispute
                </h3>
                <p className="text-[11px] text-slate-500">Order #{activeConsignment.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setDisputeModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close dispute modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Issue Type</label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#00246B] bg-white"
                >
                  {DISPUTE_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Description (optional)</label>
                <textarea
                  autoFocus
                  rows={3}
                  value={disputeNotes}
                  onChange={(e) => setDisputeNotes(e.target.value)}
                  placeholder="Briefly describe the issue with this shipment..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#00246B] resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDisputeModalOpen(false)}
                className="flex-1 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Submit Dispute
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Pickup Modal */}
      {cancelModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setCancelModalOpen(false)}
        >
          <form
            onSubmit={handleConfirmCancelPickup}
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-red-600 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  Cancel Pickup
                </h3>
                <p className="text-[11px] text-slate-500">Order #{pickupLabelData.orderId}</p>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 focus:outline-none"
                aria-label="Close cancel pickup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-slate-600">
                Are you sure you want to cancel this scheduled pickup with{' '}
                <strong className="text-slate-900">{pickupLabelData.agent}</strong>?
              </p>
              <div className="space-y-1 pt-1">
                <label className="font-semibold text-slate-700">Reason for cancellation</label>
                <select
                  autoFocus
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#00246B] bg-white"
                >
                  {CANCEL_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="flex-1 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Keep Pickup
              </button>
              <button
                type="submit"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-2.5 rounded-xl transition"
              >
                Confirm Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-[#00246B] text-white flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-bold text-[#00246B] text-sm">Bharat Commerce & Pay</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              India's unified logistics, payments, and doorstep commerce network operating with enterprise SLAs
              across 19,000+ pin codes.
            </p>
            <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              NPCI • RBI Regulated Payments • GSTIN Compliant
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900">E-Kart Logistics</h4>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li>Pincode Serviceability Directory</li>
              <li>Cash on Delivery (COD) Rules</li>
              <li>GST Compliance & E-Way Bills</li>
              <li>Prohibited Courier Items</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900">Security & Redressal</h4>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li>RTO & Transit Insurance</li>
              <li>UPI Grievance Redressal</li>
              <li>Digital Handover OTP Protocols</li>
              <li>B2B Merchant Logistics Portal</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900">Pan-India Support</h4>
            <div className="border border-slate-200 rounded-xl p-3 bg-[#F8FAFF] space-y-1">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Customer Care Toll-Free</div>
              <div className="text-base font-extrabold text-[#00246B]">1800-123-4567</div>
              <div className="text-[10px] text-slate-500">
                24×7 Support in English, Hindi & 10 Regional Languages
              </div>
            </div>
            <p className="text-[10px] text-slate-500">
              Escalations handled within 2 hours under National Consumer Care norms.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              © 2026 Bharat Commerce & Pay Services Pvt. Ltd. Verified Logistics Partner across 19,000+ Indian
              Pincodes. All rights reserved.
            </span>
            <div className="flex items-center gap-4 font-medium">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Carriage SLA Charter</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EkartLogisticsScreen;