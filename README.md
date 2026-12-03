\# The Invoice That Almost Got Paid: Lokesh Bola



\## The problem, in my words

A city council's accounts team processes hundreds of invoices. Manual data entry causes errors, like paying an invoice twice. They need an AI tool that extracts invoice data and, crucially, tells the clerk \*what is safe to approve\* and \*what needs a human look\*. The solution isn't just OCR; it's a Trust Layer that checks for duplicates and math errors.



\## Questions I asked (and the answers), and questions I'd still ask

See `QUESTIONS\_AND\_ASSUMPTIONS.md`. I assumed a single-clerk workflow, a strict "subtotal + tax = total" validation rule, and a duplicate rule based on matching Vendor Name + Invoice Number.



\## Assumptions I made

\- Single-user clerk workflow.

\- The tool advises; a human always makes the final payment decision.

\- Native PDFs only (no OCR for scanned images in v1).

\- Gemini 1.5 Flash is used as an AI fallback if regex fails to extract fields.



\## What I built and how to run it

A full-stack web app: Spring Boot backend + MySQL + React frontend.

\- \*\*Backend:\*\* Handles uploads, PDFBox text extraction, Gemini AI fallback, duplicate detection, financial validation (BigDecimal), and state management (`NEEDS\_REVIEW` -> `APPROVED`).

\- \*\*Frontend:\*\* A clean dashboard, drag-and-drop upload, and a Review page where clerks can correct AI errors.



\*\*Run locally:\*\*

1\. Create MySQL database: `CREATE DATABASE invoiceguard\_db;`

2\. Backend: Add your Gemini API key to `application.properties`. Run `mvnw.cmd spring-boot:run` (runs on port 8080).

3\. Frontend: `cd frontend \&\& npm install \&\& npm run dev` (runs on port 5173).



\## How I checked it works

See `VERIFICATION\_LOG.md`. I tested clean PDFs, dummy PDFs, duplicates, and math-error invoices. The trust layer successfully caught the errors and blocked bad invoices from being approved.



\## How I used AI tools

\- \*\*Coding Agent:\*\* Used an AI coding assistant to generate the React frontend and Spring Boot boilerplate, which saved hours of setup time. I manually wrote the trust-layer validation logic.

\- \*\*Gemini API:\*\* Integrated into the backend as an intelligent fallback when standard text extraction fails to find key fields.

\- \*\*Verification:\*\* I manually verified every AI-generated extraction against the source PDFs.



\## What I'd do next with more time

\- Implement Tesseract OCR for scanned image invoices.

\- Add batch upload (process 50 PDFs at once).

\- Build an integration with a real ERP system (like SAP) to push approved invoices directly.

\- Add multi-user authentication (Clerk vs. Supervisor roles).



\## Demo: \[Link to your 3-5 min video here]

