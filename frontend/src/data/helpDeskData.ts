export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text?: string;
  time?: string;
  statusText?: string;
  attachment?: {
    name: string;
    size: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  time: string;
  status: 'active' | 'resolved' | 'closed';
  tag?: string;
  ticketId: string;
  agentName: string;
  agentRole: string;
  agentId: string;
  agentInitials: string;
  caseLink: string;
  messages: ChatMessage[];
}

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    title: 'UPI Payment Pending - Order #BC-GFT-984210',
    preview: 'Senior Specialist Aakash V. is typing...',
    time: 'Just now',
    status: 'active',
    tag: 'NPCI Escalation',
    ticketId: '#TK-884210',
    agentName: 'Aakash Verma',
    agentRole: 'Senior Grievance Officer',
    agentId: 'BC-SUP-4091',
    agentInitials: 'AV',
    caseLink: 'https://bharatpay.in/support/t/TK-884210',
    messages: [
      {
        id: 'm1',
        sender: 'system',
        text: 'End-to-End Encrypted RBI compliant audit trail initiated • Ref #TK-884210',
      },
      {
        id: 'm2',
        sender: 'user',
        text: 'Hello, my transaction of ₹2,500 for gift voucher deduction went through but voucher status shows processing. UTR: 429810482910.',
        time: '11:42 AM',
      },
      {
        id: 'm3',
        sender: 'agent',
        text: 'Namaste Rajesh ji. I have retrieved your UTR 429810482910 from our NPCI settlement ledger. The payment is verified! I am syncing the voucher PIN now.',
        time: '11:44 AM',
        statusText: 'Bank settlement acked',
        attachment: {
          name: 'HDFC_Passbook_Oct26.pdf',
          size: '1.2 MB • Digitally Signed',
        },
      },
    ],
  },
  {
    id: '2',
    title: 'E-Kart Delivery Reschedule - Order #8021',
    preview: 'Package successfully marked for delivery by 6 PM.',
    time: 'Yesterday',
    status: 'resolved',
    tag: 'Feedback score 5/5 received',
    ticketId: '#TK-8021',
    agentName: 'Priya Nair',
    agentRole: 'Logistics Support Specialist',
    agentId: 'BC-LOG-2188',
    agentInitials: 'PN',
    caseLink: 'https://bharatpay.in/support/t/TK-8021',
    messages: [
      {
        id: 'm2-1',
        sender: 'system',
        text: 'Ticket resolved • Feedback 5/5 received',
      },
      {
        id: 'm2-2',
        sender: 'agent',
        text: 'Your E-Kart delivery for Order #8021 has been rescheduled for today before 6 PM.',
        time: 'Yesterday, 4:15 PM',
      },
    ],
  },
  {
    id: '3',
    title: 'Fastag Auto-recharge Query',
    preview: 'Autopay mandate verified for ICICI Bank Fastag.',
    time: '24 Oct',
    status: 'closed',
    ticketId: '#TK-FAST-6012',
    agentName: 'Rohan Kulkarni',
    agentRole: 'Payments Specialist',
    agentId: 'BC-PAY-1042',
    agentInitials: 'RK',
    caseLink: 'https://bharatpay.in/support/t/TK-FAST-6012',
    messages: [
      {
        id: 'm3-1',
        sender: 'system',
        text: 'Ticket closed • Ref #TK-FAST-6012',
      },
      {
        id: 'm3-2',
        sender: 'agent',
        text: 'Your autopay mandate for ICICI Bank Fastag has been verified and is active.',
        time: '24 Oct, 2:10 PM',
      },
    ],
  },
];