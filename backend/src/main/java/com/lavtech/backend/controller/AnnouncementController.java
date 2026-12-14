package com.lavtech.backend.controller;

import com.lavtech.backend.model.AnnouncementSetting;
import com.lavtech.backend.repository.AnnouncementRepository;
import com.lavtech.backend.service.FirebaseSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/announcement")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;
    private final FirebaseSyncService firebaseSyncService;

    public AnnouncementController(AnnouncementRepository announcementRepository,
                                  FirebaseSyncService firebaseSyncService) {
        this.announcementRepository = announcementRepository;
        this.firebaseSyncService = firebaseSyncService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAnnouncement() {
        Optional<AnnouncementSetting> localOpt = announcementRepository.findById("announcement");
        Optional<AnnouncementSetting> cloudOpt = firebaseSyncService.fetchAnnouncementFromFirestore();

        AnnouncementSetting result;
        if (cloudOpt.isPresent()) {
            AnnouncementSetting cloud = cloudOpt.get();
            if (localOpt.isEmpty() || isNewer(cloud.getUpdatedAt(), localOpt.get().getUpdatedAt())) {
                result = announcementRepository.save(cloud);
            } else {
                result = localOpt.get();
            }
        } else {
            result = localOpt.orElseGet(AnnouncementSetting::new);
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("announcement", result);
        return ResponseEntity.ok(body);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> updateAnnouncement(@RequestBody Map<String, Object> payload) {
        AnnouncementSetting setting = announcementRepository.findById("announcement")
                .orElseGet(AnnouncementSetting::new);
        setting.setId("announcement");

        if (payload.containsKey("enabled")) {
            Object en = payload.get("enabled");
            setting.setEnabled(en instanceof Boolean b ? b : "true".equalsIgnoreCase(String.valueOf(en)));
        }
        if (payload.containsKey("badge")) setting.setBadge(str(payload.get("badge")));
        if (payload.containsKey("message")) setting.setMessage(str(payload.get("message")));
        if (payload.containsKey("linkText")) setting.setLinkText(str(payload.get("linkText")));
        if (payload.containsKey("linkUrl")) setting.setLinkUrl(str(payload.get("linkUrl")));
        if (payload.containsKey("theme")) setting.setTheme(strOrDefault(payload.get("theme"), "amber"));
        if (payload.containsKey("bgColor")) setting.setBgColor(strOrDefault(payload.get("bgColor"), "#f59e0b"));
        if (payload.containsKey("textColor")) setting.setTextColor(strOrDefault(payload.get("textColor"), "auto"));
        if (payload.containsKey("fontSize")) setting.setFontSize(strOrDefault(payload.get("fontSize"), "sm"));
        if (payload.containsKey("fontFamily")) setting.setFontFamily(strOrDefault(payload.get("fontFamily"), "sans"));
        if (payload.containsKey("fontWeight")) setting.setFontWeight(strOrDefault(payload.get("fontWeight"), "semibold"));

        setting.setUpdatedAt(Instant.now().toString());

        AnnouncementSetting saved = announcementRepository.save(setting);
        boolean firebaseSynced = firebaseSyncService.pushAnnouncementToFirestore(saved);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("firebaseSynced", firebaseSynced);
        body.put("message", "Announcement updated in MySQL & synced to Firebase Cloud!");
        body.put("announcement", saved);
        return ResponseEntity.ok(body);
    }

    private boolean isNewer(String candidate, String current) {
        if (candidate == null || candidate.isBlank()) return false;
        if (current == null || current.isBlank()) return true;
        return candidate.compareTo(current) > 0;
    }

    private String str(Object o) {
        return o != null ? o.toString().trim() : "";
    }

    private String strOrDefault(Object o, String def) {
        String val = str(o);
        return val.isBlank() ? def : val;
    }
}
