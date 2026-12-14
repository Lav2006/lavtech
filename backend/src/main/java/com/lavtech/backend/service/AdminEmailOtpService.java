package com.lavtech.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Arrays;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class AdminEmailOtpService {

    private static final Logger log = LoggerFactory.getLogger(AdminEmailOtpService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long OTP_TTL_SECONDS = 300; // 5 minutes

    @Value("${lavtech.admin.allowed-emails:lavtech25@gmail.com}")
    private String allowedEmailsRaw;

    @Value("${spring.mail.username:lavtech25@gmail.com}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    private record OtpEntry(String code, Instant expiresAt) {}

    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    public Set<String> getAllowedEmails() {
        return Arrays.stream(allowedEmailsRaw.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }

    public boolean isEmailAuthorized(String email) {
        if (email == null || email.isBlank()) return false;
        return getAllowedEmails().contains(email.trim().toLowerCase());
    }

    public boolean isSmtpConfigured() {
        return mailSender != null && mailUsername != null && !mailUsername.isBlank()
                && mailPassword != null && !mailPassword.isBlank();
    }

    public String getAllowedEmailsDisplay() {
        return String.join(", ", getAllowedEmails());
    }

    public void sendEmailOtp(String rawEmail) {
        String email = rawEmail.trim().toLowerCase();
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        otpStore.put(email, new OtpEntry(code, Instant.now().plusSeconds(OTP_TTL_SECONDS)));

        if (!isSmtpConfigured()) {
            throw new IllegalStateException(
                    "Gmail SMTP App Password is not configured in application.properties (spring.mail.password). " +
                    "Please add your Gmail App Password or use 'Sign in with Gmail'."
            );
        }

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(mailUsername);
        msg.setTo(email);
        msg.setSubject("Lav Tech RAM Admin Console — Login Verification Code");
        msg.setText(
                "Hello Lav Tech Admin,\n\n" +
                "Your one-time verification code (OTP) to unlock the RAM Admin Console is:\n\n" +
                "    " + code + "\n\n" +
                "This code expires in 5 minutes.\n" +
                "If you did not request this login, please ignore this email.\n\n" +
                "— Lav Tech Security Systems"
        );
        mailSender.send(msg);
        log.info("Admin OTP email sent to {}", email);
    }

    public boolean verifyEmailOtp(String rawEmail, String submittedCode) {
        if (rawEmail == null || submittedCode == null) return false;
        String email = rawEmail.trim().toLowerCase();
        OtpEntry entry = otpStore.get(email);
        if (entry == null) return false;

        if (Instant.now().isAfter(entry.expiresAt())) {
            otpStore.remove(email);
            return false;
        }

        if (entry.code().equals(submittedCode.trim())) {
            otpStore.remove(email);
            return true;
        }
        return false;
    }
}
