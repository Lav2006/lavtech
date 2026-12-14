package com.lavtech.backend.controller;

import com.lavtech.backend.model.Inquiry;
import com.lavtech.backend.repository.InquiryRepository;
import com.lavtech.backend.service.DataSeederService;
import com.lavtech.backend.service.FirebaseSyncService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/inquiry")
public class InquiryController {

    private final InquiryRepository inquiryRepository;
    private final FirebaseSyncService firebaseSyncService;
    private final DataSeederService dataSeederService;

    public InquiryController(InquiryRepository inquiryRepository,
                             FirebaseSyncService firebaseSyncService,
                             DataSeederService dataSeederService) {
        this.inquiryRepository = inquiryRepository;
        this.firebaseSyncService = firebaseSyncService;
        this.dataSeederService = dataSeederService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllInquiries() {
        // Pull any mobile-submitted inquiries from Firebase Firestore into MySQL
        dataSeederService.syncInquiriesFromFirestore();
        List<Inquiry> inquiries = inquiryRepository.findAllByOrderByCreatedAtDesc();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("inquiries", inquiries);
        return ResponseEntity.ok(body);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createInquiry(@RequestBody Map<String, Object> payload) {
        String name = stringVal(payload.get("name"));
        String phone = stringVal(payload.get("phone"));
        String email = stringVal(payload.get("email"));
        String service = stringVal(payload.get("service"));
        String message = stringVal(payload.get("message"));

        if (name.isBlank() || phone.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", "Name and phone number are required."));
        }

        Inquiry inquiry = new Inquiry();
        inquiry.setId("inq_" + System.currentTimeMillis());
        inquiry.setName(name);
        inquiry.setPhone(phone);
        inquiry.setEmail(email);
        inquiry.setService(!service.isBlank() ? service : "General Inquiry");
        inquiry.setMessage(!message.isBlank() ? message : "Direct customer consultation request.");
        inquiry.setStatus("new");
        inquiry.setCreatedAt(Instant.now().toString());

        // 1. Sync to Firebase Firestore so Android app receives live update
        String docId = firebaseSyncService.createInquiryInFirestore(inquiry);
        if (docId != null && !docId.isBlank()) {
            inquiry.setFirebaseDocId(docId);
            inquiry.setId(docId);
        }

        // 2. Persist in MySQL
        Inquiry saved = inquiryRepository.save(inquiry);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("message", "Inquiry received & synced to MySQL and Firebase!");
        body.put("inquiry", saved);
        return ResponseEntity.ok(body);
    }

    @PatchMapping
    public ResponseEntity<Map<String, Object>> updateStatus(@RequestBody Map<String, Object> payload) {
        String id = stringVal(payload.get("id"));
        String status = stringVal(payload.get("status"));

        if (id.isBlank() || status.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", "Inquiry ID and new status are required."));
        }

        Optional<Inquiry> opt = inquiryRepository.findById(id)
                .or(() -> inquiryRepository.findByFirebaseDocId(id));

        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "error", "Inquiry not found."));
        }

        Inquiry inquiry = opt.get();
        inquiry.setStatus(status);
        Inquiry saved = inquiryRepository.save(inquiry);

        String fbId = inquiry.getFirebaseDocId() != null && !inquiry.getFirebaseDocId().isBlank()
                ? inquiry.getFirebaseDocId()
                : inquiry.getId();
        firebaseSyncService.updateInquiryStatusInFirestore(fbId, status);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("message", "Status updated in MySQL & Firebase.");
        body.put("inquiry", saved);
        return ResponseEntity.ok(body);
    }

    @DeleteMapping
    public ResponseEntity<Map<String, Object>> deleteByQuery(@RequestParam String id) {
        return removeInquiry(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteByPath(@PathVariable String id) {
        return removeInquiry(id);
    }

    private ResponseEntity<Map<String, Object>> removeInquiry(String id) {
        if (id == null || id.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", "Inquiry ID is required."));
        }

        Optional<Inquiry> opt = inquiryRepository.findById(id)
                .or(() -> inquiryRepository.findByFirebaseDocId(id));

        if (opt.isPresent()) {
            Inquiry inq = opt.get();
            String fbId = inq.getFirebaseDocId() != null && !inq.getFirebaseDocId().isBlank()
                    ? inq.getFirebaseDocId()
                    : inq.getId();
            inquiryRepository.delete(inq);
            firebaseSyncService.deleteInquiryFromFirestore(fbId);
        } else {
            firebaseSyncService.deleteInquiryFromFirestore(id);
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Inquiry deleted from MySQL & Firebase."));
    }

    private String stringVal(Object obj) {
        return obj != null ? obj.toString().trim() : "";
    }
}
