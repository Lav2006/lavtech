package com.lavtech.backend.controller;

import com.lavtech.backend.model.AdminUser;
import com.lavtech.backend.repository.AdminUserRepository;
import com.lavtech.backend.repository.AnnouncementRepository;
import com.lavtech.backend.repository.InquiryRepository;
import com.lavtech.backend.repository.ProductRepository;
import com.lavtech.backend.service.DataSeederService;
import com.lavtech.backend.service.FirebaseSyncService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class AdminController {

    private final AdminUserRepository adminUserRepository;
    private final ProductRepository productRepository;
    private final InquiryRepository inquiryRepository;
    private final AnnouncementRepository announcementRepository;
    private final FirebaseSyncService firebaseSyncService;
    private final DataSeederService dataSeederService;

    @Value("${lavtech.admin.allowed-emails:lavtech25@gmail.com}")
    private String allowedEmailsRaw;

    public AdminController(AdminUserRepository adminUserRepository,
                           ProductRepository productRepository,
                           InquiryRepository inquiryRepository,
                           AnnouncementRepository announcementRepository,
                           FirebaseSyncService firebaseSyncService,
                           DataSeederService dataSeederService) {
        this.adminUserRepository = adminUserRepository;
        this.productRepository = productRepository;
        this.inquiryRepository = inquiryRepository;
        this.announcementRepository = announcementRepository;
        this.firebaseSyncService = firebaseSyncService;
        this.dataSeederService = dataSeederService;
    }

    private Set<String> getAllowedEmails() {
        return Arrays.stream(allowedEmailsRaw.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }

    private boolean isEmailAuthorized(String email) {
        return email != null && !email.isBlank() && getAllowedEmails().contains(email.trim().toLowerCase());
    }

    private String getAllowedEmailsDisplay() {
        return String.join(", ", getAllowedEmails());
    }

    @GetMapping("/admin/auth/config")
    public ResponseEntity<Map<String, Object>> getAuthConfig() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("authMode", "firebase_email_link");
        body.put("allowedEmailsHint", getAllowedEmailsDisplay());
        return ResponseEntity.ok(body);
    }

    @PostMapping("/admin/auth/check-email-allowed")
    public ResponseEntity<Map<String, Object>> checkEmailAllowed(@RequestBody Map<String, Object> payload) {
        String email = str(payload.get("email")).toLowerCase();
        if (email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Email address is required."));
        }
        if (!isEmailAuthorized(email)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "success", false,
                    "error", "Access denied: " + email + " is not authorized for Admin Console access. Authorized: " +
                             getAllowedEmailsDisplay()
            ));
        }
        return ResponseEntity.ok(Map.of("success", true, "email", email));
    }

    @PostMapping("/admin/auth/verify-email-link")
    public ResponseEntity<Map<String, Object>> verifyEmailLinkLogin(@RequestBody Map<String, Object> payload) {
        String uid = str(payload.get("uid"));
        String email = str(payload.get("email")).toLowerCase();

        if (uid.isBlank() || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Firebase UID and email are required."));
        }
        if (!isEmailAuthorized(email)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "success", false,
                    "error", "Access denied: " + email + " is not authorized for Admin Console access. Authorized: " +
                             getAllowedEmailsDisplay()
            ));
        }

        AdminUser saved = saveAndSyncAdmin(uid, email, str(payload.get("phoneNumber")), "firebase_email_link");
        return ResponseEntity.ok(Map.of(
                "success", true,
                "sessionToken", uid,
                "adminUser", saved
        ));
    }

    @PostMapping("/admin/login-sync")
    public ResponseEntity<Map<String, Object>> syncAdminLogin(@RequestBody Map<String, Object> payload) {
        String uid = str(payload.get("uid"));
        String email = str(payload.get("email"));
        String phoneNumber = str(payload.get("phoneNumber"));
        String provider = str(payload.get("authProvider"));

        if (uid.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "UID is required."));
        }

        AdminUser saved = saveAndSyncAdmin(uid, email, phoneNumber, provider.isBlank() ? "firebase_email_link" : provider);
        return ResponseEntity.ok(Map.of("success", true, "adminUser", saved));
    }

    @PostMapping("/admin/sync-cloud")
    public ResponseEntity<Map<String, Object>> forceCloudSync() {
        dataSeederService.syncInquiriesFromFirestore();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Synchronized MySQL with Firebase Firestore."
        ));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("success", true);
        status.put("backend", "Spring Boot 3.4.5");
        status.put("database", "MySQL 8.0 (lavtech_db)");
        status.put("firebaseProject", "lavtech-cdc3a");
        status.put("firebaseSyncEnabled", firebaseSyncService.isFirebaseEnabled());
        status.put("productCount", productRepository.count());
        status.put("inquiryCount", inquiryRepository.count());
        status.put("announcementConfigured", announcementRepository.existsById("announcement"));
        status.put("adminAuthMode", "firebase_email_link");
        return ResponseEntity.ok(status);
    }

    private synchronized AdminUser saveAndSyncAdmin(String uid, String email, String phoneNumber, String authProvider) {
        AdminUser saved;
        try {
            AdminUser admin = adminUserRepository.findById(uid).orElseGet(AdminUser::new);
            admin.setUid(uid);
            if (!email.isBlank()) admin.setEmail(email);
            if (!phoneNumber.isBlank()) admin.setPhoneNumber(phoneNumber);
            admin.setRole("admin");
            admin.setAuthProvider(authProvider);
            admin.setLastLoginAt(Instant.now().toString());
            saved = adminUserRepository.saveAndFlush(admin);
        } catch (DataIntegrityViolationException ex) {
            AdminUser existing = adminUserRepository.findById(uid).orElseThrow(() -> ex);
            if (!email.isBlank()) existing.setEmail(email);
            if (!phoneNumber.isBlank()) existing.setPhoneNumber(phoneNumber);
            existing.setRole("admin");
            existing.setAuthProvider(authProvider);
            existing.setLastLoginAt(Instant.now().toString());
            saved = adminUserRepository.saveAndFlush(existing);
        }
        firebaseSyncService.syncAdminUserToFirestore(saved);
        return saved;
    }

    private String str(Object o) {
        return o != null ? o.toString().trim() : "";
    }
}
