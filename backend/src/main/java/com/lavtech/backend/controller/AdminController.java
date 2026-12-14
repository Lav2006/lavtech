package com.lavtech.backend.controller;

import com.lavtech.backend.model.AdminUser;
import com.lavtech.backend.repository.AdminUserRepository;
import com.lavtech.backend.repository.AnnouncementRepository;
import com.lavtech.backend.repository.InquiryRepository;
import com.lavtech.backend.repository.ProductRepository;
import com.lavtech.backend.service.AdminEmailOtpService;
import com.lavtech.backend.service.DataSeederService;
import com.lavtech.backend.service.FirebaseSyncService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AdminController {

    private final AdminUserRepository adminUserRepository;
    private final ProductRepository productRepository;
    private final InquiryRepository inquiryRepository;
    private final AnnouncementRepository announcementRepository;
    private final FirebaseSyncService firebaseSyncService;
    private final DataSeederService dataSeederService;
    private final AdminEmailOtpService adminEmailOtpService;

    public AdminController(AdminUserRepository adminUserRepository,
                           ProductRepository productRepository,
                           InquiryRepository inquiryRepository,
                           AnnouncementRepository announcementRepository,
                           FirebaseSyncService firebaseSyncService,
                           DataSeederService dataSeederService,
                           AdminEmailOtpService adminEmailOtpService) {
        this.adminUserRepository = adminUserRepository;
        this.productRepository = productRepository;
        this.inquiryRepository = inquiryRepository;
        this.announcementRepository = announcementRepository;
        this.firebaseSyncService = firebaseSyncService;
        this.dataSeederService = dataSeederService;
        this.adminEmailOtpService = adminEmailOtpService;
    }

    @GetMapping("/admin/auth/config")
    public ResponseEntity<Map<String, Object>> getAuthConfig() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("smtpConfigured", adminEmailOtpService.isSmtpConfigured());
        body.put("allowedEmailsHint", adminEmailOtpService.getAllowedEmailsDisplay());
        return ResponseEntity.ok(body);
    }

    @PostMapping("/admin/auth/request-email-otp")
    public ResponseEntity<Map<String, Object>> requestEmailOtp(@RequestBody Map<String, Object> payload) {
        String email = str(payload.get("email")).toLowerCase();
        if (email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Email address is required."));
        }
        if (!adminEmailOtpService.isEmailAuthorized(email)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "success", false,
                    "error", "Access denied: " + email + " does not have admin permission. Authorized admin: " +
                             adminEmailOtpService.getAllowedEmailsDisplay()
            ));
        }

        try {
            adminEmailOtpService.sendEmailOtp(email);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "A 6-digit verification OTP has been sent to " + email + "."
            ));
        } catch (IllegalStateException configEx) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "success", false,
                    "smtpNotConfigured", true,
                    "error", configEx.getMessage()
            ));
        } catch (MailAuthenticationException authEx) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "success", false,
                    "error", "Gmail SMTP Authentication failed: smtp.gmail.com requires a 16-character Google App Password " +
                             "(from myaccount.google.com/apppasswords with 2-Step Verification enabled), not your regular Gmail password."
            ));
        } catch (Exception mailEx) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "error", "Failed to send OTP email: " + mailEx.getMessage()
            ));
        }
    }

    @PostMapping("/admin/auth/verify-email-otp")
    public ResponseEntity<Map<String, Object>> verifyEmailOtp(@RequestBody Map<String, Object> payload) {
        String email = str(payload.get("email")).toLowerCase();
        String otp = str(payload.get("otp"));

        if (email.isBlank() || otp.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Email and OTP code are required."));
        }
        if (!adminEmailOtpService.isEmailAuthorized(email)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "success", false,
                    "error", "Unauthorized email address."
            ));
        }
        if (!adminEmailOtpService.verifyEmailOtp(email, otp)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "success", false,
                    "error", "Invalid or expired OTP code. Please request a new code."
            ));
        }

        String uid = "email_" + sha256Short(email);
        AdminUser saved = saveAndSyncAdmin(uid, email, "", "email_otp");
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

        AdminUser saved = saveAndSyncAdmin(uid, email, phoneNumber, provider.isBlank() ? "email_otp" : provider);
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
        status.put("emailOtpSmtpConfigured", adminEmailOtpService.isSmtpConfigured());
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

    private String sha256Short(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash).substring(0, 20);
        } catch (Exception e) {
            return String.valueOf(Math.abs(input.hashCode()));
        }
    }

    private String str(Object o) {
        return o != null ? o.toString().trim() : "";
    }
}
