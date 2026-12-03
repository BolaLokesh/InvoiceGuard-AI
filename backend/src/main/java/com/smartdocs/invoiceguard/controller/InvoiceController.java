package com.smartdocs.invoiceguard.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.smartdocs.invoiceguard.dto.InvoiceResponse;
import com.smartdocs.invoiceguard.service.InvoiceService;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = {
    "http://localhost:3000",
    "http://localhost:5173"
})
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping(
        value = "/upload",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<InvoiceResponse> uploadInvoice(
            @RequestParam("file") MultipartFile file)
            throws IOException {

        InvoiceResponse response = invoiceService.uploadInvoice(file);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<InvoiceResponse>> getAllInvoices() {

        return ResponseEntity.ok(invoiceService.getAllInvoices());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            invoiceService.getInvoiceById(id)
        );
    }

    @PostMapping("/{id}/validate")
    public ResponseEntity<InvoiceResponse> validateInvoice(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            invoiceService.validateInvoice(id)
        );
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<InvoiceResponse> approveInvoice(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            invoiceService.approveInvoice(id)
        );
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<InvoiceResponse> rejectInvoice(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            invoiceService.rejectInvoice(id)
        );
    }
}