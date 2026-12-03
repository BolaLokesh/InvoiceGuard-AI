
package com.smartdocs.invoiceguard.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smartdocs.invoiceguard.entity.Invoice;
import com.smartdocs.invoiceguard.entity.InvoiceItem;
import com.smartdocs.invoiceguard.repository.InvoiceRepository;

@Service
public class InvoiceValidationService {

    private static final BigDecimal TOLERANCE =
            new BigDecimal("0.02");

    private final InvoiceRepository invoiceRepository;

    public InvoiceValidationService(
            InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    public List<String> validate(Invoice invoice) {

        List<String> issues = new ArrayList<>();

        // Mandatory field validation
        if (invoice.getVendorName() == null ||
                invoice.getVendorName().isBlank()) {
            issues.add("Vendor name is missing.");
        }

        if (invoice.getInvoiceNumber() == null ||
                invoice.getInvoiceNumber().isBlank()) {
            issues.add("Invoice number is missing.");
        }

        if (invoice.getInvoiceDate() == null) {
            issues.add("Invoice date is missing.");
        }

        if (invoice.getTotalAmount() == null ||
                invoice.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            issues.add("Valid invoice total is missing.");
        }

        // Date validation
        if (invoice.getInvoiceDate() != null &&
                invoice.getDueDate() != null &&
                invoice.getDueDate().isBefore(invoice.getInvoiceDate())) {
            issues.add("Due date is earlier than invoice date.");
        }

        // Financial field validation
        if (invoice.getSubtotal() == null) {
            issues.add("Invoice subtotal is missing.");
        } else if (invoice.getSubtotal().compareTo(BigDecimal.ZERO) < 0) {
            issues.add("Invoice subtotal cannot be negative.");
        }

        if (invoice.getTaxAmount() == null) {
            issues.add("Tax amount is missing.");
        } else if (invoice.getTaxAmount().compareTo(BigDecimal.ZERO) < 0) {
            issues.add("Tax amount cannot be negative.");
        }

        // Duplicate detection
        if (invoice.getVendorName() != null &&
                !invoice.getVendorName().isBlank() &&
                invoice.getInvoiceNumber() != null &&
                !invoice.getInvoiceNumber().isBlank()) {

            String vendor = invoice.getVendorName().trim();
            String number = invoice.getInvoiceNumber().trim();

            boolean duplicate;

            if (invoice.getId() == null) {
                duplicate = invoiceRepository
                    .existsByVendorNameIgnoreCaseAndInvoiceNumberIgnoreCase(
                        vendor, number);
            } else {
                duplicate = invoiceRepository
                    .existsByVendorNameIgnoreCaseAndInvoiceNumberIgnoreCaseAndIdNot(
                        vendor, number, invoice.getId());
            }

            if (duplicate) {
                issues.add("Duplicate invoice detected for this vendor.");
            }
        }

        // Subtotal + tax = total
        if (invoice.getSubtotal() != null &&
                invoice.getTaxAmount() != null &&
                invoice.getTotalAmount() != null) {

            BigDecimal calculatedTotal =
                    invoice.getSubtotal().add(invoice.getTaxAmount());

            if (calculatedTotal.subtract(invoice.getTotalAmount())
                    .abs().compareTo(TOLERANCE) > 0) {

                issues.add(
                    "Invoice total does not match subtotal plus tax.");
            }
        }

        // Line item validation
        List<InvoiceItem> items = invoice.getItems();

        if (items == null || items.isEmpty()) {
            issues.add("No invoice line items were extracted.");
        } else {

            BigDecimal itemSubtotal = BigDecimal.ZERO;

            for (InvoiceItem item : items) {

                if (item.getDescription() == null ||
                        item.getDescription().isBlank()) {
                    issues.add("A line item has no description.");
                }

                if (item.getQuantity() == null ||
                        item.getQuantity() <= 0) {
                    issues.add("A line item has an invalid quantity.");
                    continue;
                }

                if (item.getUnitPrice() == null ||
                        item.getUnitPrice().compareTo(BigDecimal.ZERO) < 0) {
                    issues.add("A line item has an invalid unit price.");
                    continue;
                }

                if (item.getLineTotal() == null) {
                    issues.add("A line item total is missing.");
                    continue;
                }

                BigDecimal calculatedLineTotal =
                        item.getUnitPrice().multiply(
                            BigDecimal.valueOf(item.getQuantity()));

                if (calculatedLineTotal.subtract(item.getLineTotal())
                        .abs().compareTo(TOLERANCE) > 0) {
                    issues.add(
                        "Line item amount does not match quantity multiplied by unit price.");
                }

                itemSubtotal = itemSubtotal.add(item.getLineTotal());
            }

            if (invoice.getSubtotal() != null &&
                    itemSubtotal.subtract(invoice.getSubtotal())
                            .abs().compareTo(TOLERANCE) > 0) {
                issues.add(
                    "Sum of line items does not match invoice subtotal.");
            }
        }

        return issues;
    }
}
