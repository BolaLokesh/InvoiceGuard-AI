package com.smartdocs.invoiceguard.service;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Service
public class GeminiExtractionService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.url:}")
    private String apiUrl;

    @Value("${gemini.enabled:false}")
    private boolean enabled;

    private final RestTemplate rest = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();

    public boolean isEnabled() {
        return enabled && apiKey != null && !apiKey.isBlank();
    }

    public Extracted extractFromText(String invoiceText) {
        Extracted out = new Extracted();
        if (!isEnabled() || invoiceText == null || invoiceText.isBlank()) {
            return out;
        }

        String prompt = "Extract invoice data from the text below. " +
            "Return ONLY a JSON object with these fields: " +
            "vendorName (string), invoiceNumber (string), " +
            "invoiceDate (YYYY-MM-DD or null), dueDate (YYYY-MM-DD or null), " +
            "subtotal (number or null), taxAmount (number or null), " +
            "totalAmount (number or null). " +
            "If a value is not clearly present, use null. " +
            "Do not invent values. Do not include explanatory text.\n\n" +
            "TEXT START\n" + invoiceText + "\nTEXT END";

        try {
            ObjectNode root = mapper.createObjectNode();
            ArrayNode contents = root.putArray("contents");
            ObjectNode part = contents.addObject().putArray("parts").addObject();
            part.put("text", prompt);
            ObjectNode gen = root.putObject("generationConfig");
            gen.put("temperature", 0.1);
            gen.put("responseMimeType", "application/json");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", apiKey);
            String url = apiUrl;
            
            
            HttpEntity<String> req = new HttpEntity<>(mapper.writeValueAsString(root), headers);
            ResponseEntity<String> resp = rest.postForEntity(url, req, String.class);

            if (resp.getStatusCode() != HttpStatus.OK || resp.getBody() == null) {
                return out;
            }
            JsonNode json = mapper.readTree(resp.getBody());
            JsonNode candidates = json.path("candidates");
            if (!candidates.isArray() || candidates.size() == 0) return out;
            JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
            String raw = textNode.asText("").trim();

            // Gemini sometimes wraps JSON in ```json ... ```
            if (raw.startsWith("```")) {
                int firstNewline = raw.indexOf('\n');
                int lastFence = raw.lastIndexOf("```");
                if (firstNewline > 0 && lastFence > firstNewline) {
                    raw = raw.substring(firstNewline + 1, lastFence).trim();
                }
            }

            JsonNode data = mapper.readTree(raw);
            out.vendorName = asString(data, "vendorName");
            out.invoiceNumber = asString(data, "invoiceNumber");
            out.invoiceDate = asString(data, "invoiceDate");
            out.dueDate = asString(data, "dueDate");
            out.subtotal = asDecimal(data, "subtotal");
            out.taxAmount = asDecimal(data, "taxAmount");
            out.totalAmount = asDecimal(data, "totalAmount");
            out.success = true;

        } catch (Exception e) {
            System.err.println("[Gemini] extraction failed: " + e.getMessage());
        }
        return out;
    }

    private static String asString(JsonNode n, String field) {
        JsonNode v = n.path(field);
        if (v.isNull() || v.isMissingNode()) return null;
        String s = v.asText();
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private static BigDecimal asDecimal(JsonNode n, String field) {
        JsonNode v = n.path(field);
        if (v.isNull() || v.isMissingNode()) return null;
        try {
            return new BigDecimal(v.asText());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public static class Extracted {
        public boolean success = false;
        public String vendorName;
        public String invoiceNumber;
        public String invoiceDate;
        public String dueDate;
        public BigDecimal subtotal;
        public BigDecimal taxAmount;
        public BigDecimal totalAmount;
    }
}