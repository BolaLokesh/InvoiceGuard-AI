package com.smartdocs.invoiceguard.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.smartdocs.invoiceguard.dto.InvoiceResponse;
import com.smartdocs.invoiceguard.entity.Invoice;
import com.smartdocs.invoiceguard.enums.InvoiceStatus;
import com.smartdocs.invoiceguard.repository.InvoiceRepository;

@Service
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final PdfExtractionService pdfExtractionService;
    private final InvoiceValidationService validationService;

    public InvoiceService(
            InvoiceRepository invoiceRepository,
            PdfExtractionService pdfExtractionService,
            InvoiceValidationService validationService) {

        this.invoiceRepository = invoiceRepository;
        this.pdfExtractionService = pdfExtractionService;
        this.validationService = validationService;
    }

    public InvoiceResponse uploadInvoice(MultipartFile file)
            throws IOException {

        String extractedText = pdfExtractionService.extractText(file);

        Invoice invoice = new Invoice();

        invoice.setOriginalFileName(file.getOriginalFilename());
        invoice.setExtractedText(extractedText);

        extractInvoiceDetails(extractedText, invoice);

        // Every newly uploaded invoice requires validation.
        invoice.setStatus(InvoiceStatus.NEEDS_REVIEW);

        Invoice savedInvoice = invoiceRepository.save(invoice);

        return new InvoiceResponse(savedInvoice);
    }

    private void extractInvoiceDetails(String text, Invoice invoice) {

        // Extract invoice number
        String invoiceNumber = extractValue(
            text,
            "(?im)^\\s*(?:Invoice\\s*(?:Number|No\\.?|#))\\s*[:#-]?\\s*([^\\r\\n]+)"
        );

        invoice.setInvoiceNumber(cleanValue(invoiceNumber));

        // Extract vendor name using the first non-empty line.
        String vendorName = text.lines()
            .map(String::trim)
            .filter(line -> !line.isEmpty())
            .findFirst()
            .orElse(null);

        invoice.setVendorName(cleanValue(vendorName));

        // Extract invoice date
        String invoiceDate = extractValue(
            text,
            "(?im)^\\s*Invoice\\s*Date\\s*[:#-]?\\s*([^\\r\\n]+)"
        );

        invoice.setInvoiceDate(parseDate(invoiceDate));

        // Extract due date
        String dueDate = extractValue(
            text,
            "(?im)^\\s*Due\\s*Date\\s*[:#-]?\\s*([^\\r\\n]+)"
        );

        invoice.setDueDate(parseDate(dueDate));

        // Extract subtotal
        invoice.setSubtotal(extractAmount(
            text,
            "(?im)^\\s*Subtotal\\s*[:#-]?\\s*([^\\r\\n]+)"
        ));

        // Extract tax
        invoice.setTaxAmount(extractAmount(
            text,
            "(?im)^\\s*(?:Tax|Total\\s*Tax)\\s*[:#-]?\\s*([^\\r\\n]+)"
        ));

        // Extract grand total
        invoice.setTotalAmount(extractAmount(
            text,
            "(?im)^\\s*(?:Grand\\s*Total|Total\\s*Due|Total\\s*Amount|Total)\\s*[:#-]?\\s*([^\\r\\n]+)"
        ));
    }

    private String extractValue(String text, String regex) {

        Matcher matcher = Pattern.compile(regex).matcher(text);

        if (matcher.find()) {
            return matcher.group(1).trim();
        }

        return null;
    }

    private String cleanValue(String value) {

        if (value == null) {
            return null;
        }

        return value.replaceAll("\\s+", " ").trim();
    }

    private LocalDate parseDate(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        String cleaned = value.trim();

        List<DateTimeFormatter> formats = List.of(
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("d/M/yyyy"),
            DateTimeFormatter.ofPattern("dd-MM-yyyy"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.ENGLISH),
            DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH)
        );

        for (DateTimeFormatter formatter : formats) {
            try {
                return LocalDate.parse(cleaned, formatter);
            } catch (DateTimeParseException ignored) {
                // Try the next supported format.
            }
        }

        return null;
    }

    private BigDecimal extractAmount(String text, String regex) {

        String value = extractValue(text, regex);

        if (value == null) {
            return null;
        }

        Matcher matcher = Pattern.compile(
            "-?\\d[\\d,]*(?:\\.\\d{1,2})?"
        ).matcher(value);

        if (matcher.find()) {
            try {
                return new BigDecimal(
                    matcher.group().replace(",", "")
                );
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getAllInvoices() {

        return invoiceRepository.findAll()
            .stream()
            .map(InvoiceResponse::new)
            .toList();
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(Long id) {

        Invoice invoice = findInvoice(id);

        return new InvoiceResponse(invoice);
    }

    public InvoiceResponse validateInvoice(Long id) {

        Invoice invoice = findInvoice(id);

        if (invoice.getStatus() == InvoiceStatus.APPROVED ||
                invoice.getStatus() == InvoiceStatus.REJECTED) {
            throw new IllegalStateException(
                "A finalised invoice cannot be validated again."
            );
        }

        List<String> issues = validationService.validate(invoice);

        if (issues.isEmpty()) {
            invoice.setStatus(InvoiceStatus.READY_FOR_REVIEW);
            invoice.setValidationIssues("No validation issues detected.");
        } else {
            invoice.setStatus(InvoiceStatus.NEEDS_REVIEW);
            invoice.setValidationIssues(String.join(" ", issues));
        }

        return new InvoiceResponse(invoiceRepository.save(invoice));
    }

    public InvoiceResponse approveInvoice(Long id) {

        Invoice invoice = findInvoice(id);

        if (invoice.getStatus() != InvoiceStatus.READY_FOR_REVIEW) {
            throw new IllegalStateException(
                "Invoice must pass validation before approval."
            );
        }

        invoice.setStatus(InvoiceStatus.APPROVED);
        invoice.setValidationIssues("Approved by human reviewer.");

        return new InvoiceResponse(invoiceRepository.save(invoice));
    }

    public InvoiceResponse rejectInvoice(Long id) {

        Invoice invoice = findInvoice(id);

        if (invoice.getStatus() == InvoiceStatus.APPROVED ||
                invoice.getStatus() == InvoiceStatus.REJECTED) {
            throw new IllegalStateException(
                "This invoice has already been finalised."
            );
        }

        invoice.setStatus(InvoiceStatus.REJECTED);
        invoice.setValidationIssues("Rejected by human reviewer.");

        return new InvoiceResponse(invoiceRepository.save(invoice));
    }

    private Invoice findInvoice(Long id) {

        return invoiceRepository.findById(id)
            .orElseThrow(() ->
                new IllegalArgumentException(
                    "Invoice not found with ID: " + id
                )
            );
    }
}