package com.smartdocs.invoiceguard.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.smartdocs.invoiceguard.entity.Invoice;
import com.smartdocs.invoiceguard.enums.InvoiceStatus;

public class InvoiceResponse {

    private Long id;
    private String vendorName;
    private String invoiceNumber;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String originalFileName;
    private InvoiceStatus status;
    private String validationIssues;
    private LocalDateTime uploadedAt;

    public InvoiceResponse(Invoice invoice) {
        this.id = invoice.getId();
        this.vendorName = invoice.getVendorName();
        this.invoiceNumber = invoice.getInvoiceNumber();
        this.invoiceDate = invoice.getInvoiceDate();
        this.dueDate = invoice.getDueDate();
        this.subtotal = invoice.getSubtotal();
        this.taxAmount = invoice.getTaxAmount();
        this.totalAmount = invoice.getTotalAmount();
        this.originalFileName = invoice.getOriginalFileName();
        this.status = invoice.getStatus();
        this.validationIssues = invoice.getValidationIssues();
        this.uploadedAt = invoice.getUploadedAt();
    }

    public Long getId() {
        return id;
    }

    public String getVendorName() {
        return vendorName;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public LocalDate getInvoiceDate() {
        return invoiceDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public BigDecimal getTaxAmount() {
        return taxAmount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public InvoiceStatus getStatus() {
        return status;
    }

    public String getValidationIssues() {
        return validationIssues;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}