\# Questions \& Assumptions



\## Questions I would ask the council

1\. \*\*Who uses this daily?\*\* Is it a single clerk, or does a supervisor need to approve the clerk's review?

2\. \*\*What is the ERP system?\*\* Do we need to export this to CSV, or will this integrate via API (e.g., SAP, Oracle)?

3\. \*\*What counts as "safe to approve"?\*\* Is a high extraction confidence enough, or must the math perfectly reconcile every time? 

4\. \*\*What counts as a duplicate?\*\* Same invoice number? Same amount and date within 30 days? A resubmitted corrected invoice?

5\. \*\*Which fields are absolutely mandatory\*\* for payment, and which are nice-to-have?

6\. \*\*Are there scanned/image-only PDFs?\*\* If so, OCR is required, which has a higher error rate than native PDF text extraction.

7\. \*\*Data Residency:\*\* Can invoice data leave the council's network to a third-party AI API (like Gemini), or does this need a strictly local AI model?



\## Assumptions I made

Where the brief did not specify, I made these decisions:

\- \*\*Workflow:\*\* Invoices start as `NEEDS\_REVIEW`. They must be manually validated (moving to `READY\_FOR\_REVIEW`) before they can be `APPROVED`. 

\- \*\*Duplicate Logic:\*\* An invoice is a duplicate if the extracted `vendorName` AND `invoiceNumber` match an existing record in the database.

\- \*\*Math Validation:\*\* The system requires `Subtotal + TaxAmount = TotalAmount` (with a 2-cent tolerance for rounding). It also checks if the sum of line items equals the subtotal.

\- \*\*Extraction Strategy:\*\* I use regex first for standard native PDFs (fast, free). If mandatory fields are missing, it falls back to the Gemini 1.5 Flash AI model to read the text.

\- \*\*PDF Only:\*\* The backend currently only accepts native PDF text extraction. Scanned images (JPG/PNG) are rejected in this MVP version because they require an OCR pipeline.

