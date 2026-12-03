\# Verification Log



| # | Invoice Type | What the tool extracted | What was wrong | Classification | How I verified |

|---|---|---|---|---|---|

| 1 | Clean PDF (Generated) | Vendor: Acme Technologies<br>Inv#: INV-2026-001<br>Total: 12500.00 | Nothing. All fields matched. | PASS (Ready) | Compared against the source PDF. Math reconciled (10000 + 2500 = 12500). |

| 2 | Dummy PDF | Vendor: "Dummy PDF file"<br>Total: null | Extracted the title of the PDF instead of a vendor. | FAIL (Needs Review) | Tool correctly flagged it because mandatory fields were missing. |

| 3 | Duplicate PDF | Same vendor and Inv# as #1 | Duplicate detected | BLOCKED | Database check found the existing `vendorName` + `invoiceNumber`. |

| 4 | Math Error PDF | Vendor: Acme<br>Total: 12500.00<br>Subtotal: 5000.00 | Total does not match subtotal + tax | FAIL (Needs Review) | The `InvoiceValidationService` caught the math mismatch. |

| 5 | Missing Field PDF | Vendor: Acme<br>Inv#: null | Missing invoice number | FAIL (Needs Review) | Tool flagged it because `invoiceNumber` is mandatory. |



\## Summary

\- \*\*Clean invoices\*\* extract perfectly and pass validation.

\- \*\*Messy invoices\*\* (dummy, math errors, missing fields) fail gracefully. The tool does not crash; it simply puts them in `NEEDS\_REVIEW` and lists the specific error (e.g., "Duplicate invoice detected").

\- \*\*Known Limit:\*\* The current version does not extract line items automatically from the PDF text; they must be entered manually during review. 

