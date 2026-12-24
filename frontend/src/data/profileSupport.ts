export type ProfileDetails = {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  emailVerified: boolean;
  phoneVerified: boolean;
};

export type AddressKind = "Home" | "Work" | "Other";

export type DeliveryAddress = {
  id: string;
  type: AddressKind;
  fullName: string;
  phone: string;
  pinCode: string;
  houseFlat: string;
  street: string;
  city: string;
  state: string;
  landmark: string;
  isDefault: boolean;
};

export type TicketPriority = "Low" | "Medium" | "High (Critical)";
export type TicketStatus = "Open" | "In Progress" | "Resolved";
export type TicketFilter = "All" | TicketStatus;

export type TicketAttachment = {
  name: string;
  size: number;
  type: string;
};

export type SupportTicket = {
  id: string;
  subject: string;
  bookingReference: string;
  category: string;
  priority: TicketPriority;
  description: string;
  attachments: TicketAttachment[];
  createdAt: string;
  status: TicketStatus;
  lastUpdate: string;
  sla: string;
};

export const ticketCategories = [
  "Order & Delivery Issue",
  "Payment & Refund",
  "Product Issue",
  "Doorstep Service",
  "Account & Profile",
  "Technical Issue",
  "GST & Invoicing",
  "Other",
] as const;

export const demoAddresses: DeliveryAddress[] = [
  {
    id: "demo-home-address",
    type: "Home",
    fullName: "",
    phone: "",
    pinCode: "560001",
    houseFlat: "Flat 101, Demo Apartments",
    street: "Example Road",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "",
    isDefault: true,
  },
  {
    id: "demo-work-address",
    type: "Work",
    fullName: "",
    phone: "",
    pinCode: "122001",
    houseFlat: "Demo Office, Business Centre",
    street: "Sample Avenue",
    city: "Gurugram",
    state: "Haryana",
    landmark: "",
    isDefault: false,
  },
];

export const createDemoTickets = (): SupportTicket[] => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      id: "#TKT-DEMO-89201",
      subject: "Doorstep service schedule enquiry",
      bookingReference: "Sample booking reference",
      category: "Doorstep Service",
      priority: "Medium",
      description:
        "Example record only. This ticket was not sent to a support team.",
      attachments: [],
      createdAt: new Date(now - 3 * day).toISOString(),
      status: "In Progress",
      lastUpdate: "Example update",
      sla: "Provider response unavailable",
    },
    {
      id: "#TKT-DEMO-77412",
      subject: "Refund status enquiry",
      bookingReference: "Sample order reference",
      category: "Payment & Refund",
      priority: "Low",
      description:
        "Example record only. This ticket was not sent to a support team.",
      attachments: [],
      createdAt: new Date(now - 5 * day).toISOString(),
      status: "Open",
      lastUpdate: "Example update",
      sla: "Provider response unavailable",
    },
    {
      id: "#TKT-DEMO-65099",
      subject: "Invoice details enquiry",
      bookingReference: "Sample invoice reference",
      category: "GST & Invoicing",
      priority: "Low",
      description:
        "Example record only. This ticket was not sent to a support team.",
      attachments: [],
      createdAt: new Date(now - 8 * day).toISOString(),
      status: "Resolved",
      lastUpdate: "Example update",
      sla: "Provider response unavailable",
    },
  ];
};

export const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatTicketDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
