package com.smartdocs.invoiceguard.repository;



import org.springframework.data.jpa.repository.JpaRepository;

import com.smartdocs.invoiceguard.entity.Invoice;

public interface InvoiceRepository
        extends JpaRepository<Invoice, Long> {

    boolean existsByVendorNameIgnoreCaseAndInvoiceNumberIgnoreCase(
        String vendorName,
        String invoiceNumber
    );

    boolean existsByVendorNameIgnoreCaseAndInvoiceNumberIgnoreCaseAndIdNot(
        String vendorName,
        String invoiceNumber,
        Long id
    );
}