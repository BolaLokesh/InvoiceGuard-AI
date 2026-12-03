
export const mockInvoices = [
  {
    id: 1,
    vendor: "Acme Technologies",
    invoiceNumber: "INV-2026-001",
    date: "2026-11-28",
    dueDate: "2026-12-28",
    amount: 12500,
    subtotal: 10000,
    tax: 2500,
    status: "APPROVED",
    confidence: 98,
    duplicate: false,
    fileName: "acme_invoice.pdf",
    items: [
      {
        description: "Software License",
        quantity: 2,
        unitPrice: 5000,
        total: 10000
      }
    ]
  },
  {
    id: 2,
    vendor: "Global Office Supplies",
    invoiceNumber: "INV-2026-002",
    date: "2026-11-29",
    dueDate: "2026-12-29",
    amount: 8750,
    subtotal: 7000,
    tax: 1750,
    status: "PENDING",
    confidence: 86,
    duplicate: false,
    fileName: "office_supplies.pdf",
    items: [
      {
        description: "Office Chairs",
        quantity: 5,
        unitPrice: 1400,
        total: 7000
      }
    ]
  },
  {
    id: 3,
    vendor: "Acme Technologies",
    invoiceNumber: "INV-2026-001",
    date: "2026-11-30",
    dueDate: "2026-12-30",
    amount: 12500,
    subtotal: 10000,
    tax: 2500,
    status: "FLAGGED",
    confidence: 99,
    duplicate: true,
    fileName: "duplicate_invoice.pdf",
    items: [
      {
        description: "Software License",
        quantity: 2,
        unitPrice: 5000,
        total: 10000
      }
    ]
  },
  {
    id: 4,
    vendor: "Metro Electricals",
    invoiceNumber: "ME-2026-104",
    date: "2026-11-25",
    dueDate: "2026-12-25",
    amount: 45000,
    subtotal: 40000,
    tax: 5000,
    status: "REVIEW",
    confidence: 67,
    duplicate: false,
    fileName: "metro_invoice.pdf",
    items: [
      {
        description: "Electrical Equipment",
        quantity: 4,
        unitPrice: 10000,
        total: 40000
      }
    ]
  },
  {
    id: 5,
    vendor: "City Transport Services",
    invoiceNumber: "CTS-2026-050",
    date: "2026-11-27",
    dueDate: "2026-12-27",
    amount: 6200,
    subtotal: 5000,
    tax: 1200,
    status: "APPROVED",
    confidence: 96,
    duplicate: false,
    fileName: "transport_invoice.pdf",
    items: [
      {
        description: "Transport Services",
        quantity: 1,
        unitPrice: 5000,
        total: 5000
      }
    ]
  }
];
