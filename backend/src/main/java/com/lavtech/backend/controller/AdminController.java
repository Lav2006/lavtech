package com.lavtech.backend.controller;

import com.lavtech.backend.model.AdminLoginRequest;
import com.lavtech.backend.model.AdminUser;
import com.lavtech.backend.repository.AdminLoginRequestRepository;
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
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class AdminController {

    private final AdminUserRepository adminUserRepository;
    private final AdminLoginRequestRepository loginRequestRepository;
    private final ProductRepository productRepository;
    private final InquiryRepository inquiryRepository;
    private final AnnouncementRepository announcementRepository;
    private final FirebaseSyncService firebaseSyncService;
    private final DataSeederService dataSeederService;

    @Value("${lavtech.admin.allowed-emails:lavtech25@gmail.com}")
    private String allowedEmailsRaw;

    public AdminController(AdminUserRepository adminUserRepository,
                           AdminLoginRequestRepository loginRequestRepository,
                           ProductRepository productRepository,
                           InquiryRepository inquiryRepository,
                           AnnouncementRepository announcementRepository,
                           FirebaseSyncService firebaseSyncService,
                           DataSeederService dataSeederService) {
        this.adminUserRepository = adminUserRepository;
        this.loginRequestRepository = loginRequestRepository;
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

    @PostMapping("/admin/auth/login-request")
    public ResponseEntity<Map<String, Object>> createLoginRequest(@RequestBody Map<String, Object> payload) {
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

        Instant now = Instant.now();
        AdminLoginRequest req = new AdminLoginRequest();
        req.setRequestId("req_" + UUID.randomUUID().toString().replace("-", ""));
        req.setEmail(email);
        req.setStatus("pending");
        req.setCreatedAt(now.toString());
        req.setExpiresAt(now.plus(15, ChronoUnit.MINUTES).toString());

        AdminLoginRequest saved = loginRequestRepository.save(req);
        firebaseSyncService.pushLoginRequestToFirestore(saved);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("requestId", saved.getRequestId());
        body.put("email", saved.getEmail());
        body.put("status", saved.getStatus());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/admin/auth/login-request/{requestId}")
    public ResponseEntity<Map<String, Object>> getLoginRequestStatus(@PathVariable String requestId) {
        Optional<AdminLoginRequest> opt = loginRequestRepository.findById(requestId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "error", "Login request not found."));
        }

        AdminLoginRequest req = opt.get();
        if ("pending".equals(req.getStatus()) && isExpired(req.getExpiresAt())) {
            req.setStatus("expired");
            loginRequestRepository.save(req);
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("requestId", req.getRequestId());
        body.put("email", req.getEmail());
        body.put("status", req.getStatus());
        body.put("uid", req.getUid() != null ? req.getUid() : "");
        body.put("sessionToken", req.getSessionToken() != null ? req.getSessionToken() : "");
        return ResponseEntity.ok(body);
    }

    @PostMapping("/admin/auth/verify-email-link")
    public ResponseEntity<Map<String, Object>> verifyEmailLinkLogin(@RequestBody Map<String, Object> payload) {
        String uid = str(payload.get("uid"));
        String email = str(payload.get("email")).toLowerCase();
        String requestId = str(payload.get("requestId"));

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

        if (!requestId.isBlank()) {
            AdminLoginRequest loginReq = loginRequestRepository.findById(requestId).orElseGet(() -> {
                AdminLoginRequest created = new AdminLoginRequest();
                created.setRequestId(requestId);
                created.setEmail(email);
                created.setCreatedAt(Instant.now().toString());
                created.setExpiresAt(Instant.now().plus(15, ChronoUnit.MINUTES).toString());
                return created;
            });
            if (!isExpired(loginReq.getExpiresAt())) {
                loginReq.setStatus("approved");
                loginReq.setUid(uid);
                loginReq.setSessionToken(uid);
                loginReq.setApprovedAt(Instant.now().toString());
                AdminLoginRequest updated = loginRequestRepository.save(loginReq);
                firebaseSyncService.pushLoginRequestToFirestore(updated);
            }
        }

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

    private boolean isExpired(String expiresAtIso) {
        if (expiresAtIso == null || expiresAtIso.isBlank()) return false;
        try {
            return Instant.now().isAfter(Instant.parse(expiresAtIso));
        } catch (Exception e) {
            return false;
        }
    }

    private String str(Object o) {
        return o != null ? o.toString().trim() : "";
    }
}
