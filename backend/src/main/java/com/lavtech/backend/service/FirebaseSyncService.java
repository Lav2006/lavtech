package com.lavtech.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lavtech.backend.model.AdminLoginRequest;
import com.lavtech.backend.model.AdminUser;
import com.lavtech.backend.model.AnnouncementSetting;
import com.lavtech.backend.model.Inquiry;
import com.lavtech.backend.model.Product;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Dual-sync bridge between Spring Boot / MySQL and Google Firebase Firestore
 * so Web (Angular) and Native Android App stay synchronized in real time.
 */
@Service
public class FirebaseSyncService {

    private static final Logger log = LoggerFactory.getLogger(FirebaseSyncService.class);

    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();

    @Value("${lavtech.firebase.project-id:lavtech-cdc3a}")
    private String projectId;

    @Value("${lavtech.firebase.enabled:true}")
    private boolean enabled;

    private String baseDocUrl() {
        return "https://firestore.googleapis.com/v1/projects/" + projectId + "/databases/(default)/documents";
    }

    public boolean isFirebaseEnabled() {
        return enabled && projectId != null && !projectId.isBlank();
    }

    // ==================== ANNOUNCEMENT SYNC ====================

    public Optional<AnnouncementSetting> fetchAnnouncementFromFirestore() {
        if (!isFirebaseEnabled()) return Optional.empty();
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/settings/announcement"))
                    .timeout(Duration.ofSeconds(8))
                    .GET()
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200) {
                JsonNode root = mapper.readTree(resp.body());
                JsonNode fields = root.path("fields");
                if (!fields.isMissingNode()) {
                    AnnouncementSetting s = new AnnouncementSetting();
                    s.setId("announcement");
                    s.setEnabled(readBool(fields, "enabled", true));
                    s.setBadge(readStr(fields, "badge", ""));
                    s.setMessage(readStr(fields, "message", "Welcome to Lav Tech"));
                    s.setLinkText(readStr(fields, "linkText", ""));
                    s.setLinkUrl(readStr(fields, "linkUrl", "/contact"));
                    s.setTheme(readStr(fields, "theme", "amber"));
                    s.setBgColor(readStr(fields, "bgColor", "#f59e0b"));
                    s.setTextColor(readStr(fields, "textColor", "auto"));
                    s.setFontSize(readStr(fields, "fontSize", "sm"));
                    s.setFontFamily(readStr(fields, "fontFamily", "sans"));
                    s.setFontWeight(readStr(fields, "fontWeight", "semibold"));
                    s.setUpdatedAt(readStr(fields, "updatedAt", ""));
                    return Optional.of(s);
                }
            }
        } catch (Exception e) {
            log.warn("Firestore announcement fetch notice: {}", e.getMessage());
        }
        return Optional.empty();
    }

    public boolean pushAnnouncementToFirestore(AnnouncementSetting setting) {
        if (!isFirebaseEnabled()) return false;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();

            putBool(fields, "enabled", setting.isEnabled());
            putString(fields, "badge", nonNull(setting.getBadge()));
            putString(fields, "message", nonNull(setting.getMessage()));
            putString(fields, "linkText", nonNull(setting.getLinkText()));
            putString(fields, "linkUrl", nonNull(setting.getLinkUrl()));
            putString(fields, "theme", nonNull(setting.getTheme(), "amber"));
            putString(fields, "bgColor", nonNull(setting.getBgColor(), "#f59e0b"));
            putString(fields, "textColor", nonNull(setting.getTextColor(), "auto"));
            putString(fields, "fontSize", nonNull(setting.getFontSize(), "sm"));
            putString(fields, "fontFamily", nonNull(setting.getFontFamily(), "sans"));
            putString(fields, "fontWeight", nonNull(setting.getFontWeight(), "semibold"));
            putString(fields, "updatedAt", nonNull(setting.getUpdatedAt()));
            root.set("fields", fields);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/settings/announcement"))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .method("PATCH", HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            return resp.statusCode() >= 200 && resp.statusCode() < 300;
        } catch (Exception e) {
            log.warn("Firestore announcement push notice: {}", e.getMessage());
            return false;
        }
    }

    // ==================== INQUIRY SYNC ====================

    public List<Inquiry> fetchInquiriesFromFirestore() {
        List<Inquiry> list = new ArrayList<>();
        if (!isFirebaseEnabled()) return list;
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/inquiries?pageSize=200"))
                    .timeout(Duration.ofSeconds(8))
                    .GET()
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200) {
                JsonNode root = mapper.readTree(resp.body());
                JsonNode docs = root.path("documents");
                if (docs.isArray()) {
                    for (JsonNode doc : docs) {
                        String fullName = doc.path("name").asText("");
                        String docId = fullName.contains("/") ? fullName.substring(fullName.lastIndexOf('/') + 1) : fullName;
                        JsonNode fields = doc.path("fields");

                        Inquiry inq = new Inquiry();
                        inq.setId(docId);
                        inq.setFirebaseDocId(docId);
                        inq.setName(readStr(fields, "name", "Customer"));
                        inq.setPhone(readStr(fields, "phone", ""));
                        inq.setEmail(readStr(fields, "email", ""));
                        inq.setService(readStr(fields, "service", "General Inquiry"));
                        inq.setMessage(readStr(fields, "message", ""));
                        inq.setStatus(readStr(fields, "status", "new"));
                        inq.setCreatedAt(readStr(fields, "createdAt", ""));
                        list.add(inq);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Firestore inquiries fetch notice: {}", e.getMessage());
        }
        return list;
    }

    public String createInquiryInFirestore(Inquiry inq) {
        if (!isFirebaseEnabled()) return null;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();
            putString(fields, "name", nonNull(inq.getName()));
            putString(fields, "phone", nonNull(inq.getPhone()));
            putString(fields, "email", nonNull(inq.getEmail()));
            putString(fields, "service", nonNull(inq.getService(), "General Inquiry"));
            putString(fields, "message", nonNull(inq.getMessage()));
            putString(fields, "status", nonNull(inq.getStatus(), "new"));
            putString(fields, "createdAt", nonNull(inq.getCreatedAt()));
            root.set("fields", fields);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/inquiries"))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode resNode = mapper.readTree(resp.body());
                String docName = resNode.path("name").asText("");
                if (docName.contains("/")) {
                    return docName.substring(docName.lastIndexOf('/') + 1);
                }
            }
        } catch (Exception e) {
            log.warn("Firestore inquiry create notice: {}", e.getMessage());
        }
        return null;
    }

    public void updateInquiryStatusInFirestore(String docId, String status) {
        if (!isFirebaseEnabled() || docId == null || docId.isBlank()) return;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();
            putString(fields, "status", status);
            root.set("fields", fields);

            String encodedId = URLEncoder.encode(docId, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/inquiries/" + encodedId + "?updateMask.fieldPaths=status"))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .method("PATCH", HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore inquiry status update notice: {}", e.getMessage());
        }
    }

    public void deleteInquiryFromFirestore(String docId) {
        if (!isFirebaseEnabled() || docId == null || docId.isBlank()) return;
        try {
            String encodedId = URLEncoder.encode(docId, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/inquiries/" + encodedId))
                    .timeout(Duration.ofSeconds(8))
                    .DELETE()
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore inquiry delete notice: {}", e.getMessage());
        }
    }

    // ==================== PRODUCT SYNC ====================

    public void pushProductToFirestore(Product product) {
        if (!isFirebaseEnabled() || product == null || product.getId() == null) return;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();
            putString(fields, "id", nonNull(product.getId()));
            putString(fields, "name", nonNull(product.getName()));
            putString(fields, "category", nonNull(product.getCategory()));
            putString(fields, "categoryLabel", nonNull(product.getCategoryLabel()));
            putString(fields, "brand", nonNull(product.getBrand()));
            putString(fields, "description", nonNull(product.getDescription()));
            putString(fields, "image", nonNull(product.getImage()));
            putString(fields, "badge", nonNull(product.getBadge()));
            putString(fields, "createdAt", nonNull(product.getCreatedAt()));

            ObjectNode arrayVal = mapper.createObjectNode();
            ArrayNode values = mapper.createArrayNode();
            if (product.getSpecs() != null) {
                for (String spec : product.getSpecs()) {
                    ObjectNode sNode = mapper.createObjectNode();
                    sNode.put("stringValue", spec);
                    values.add(sNode);
                }
            }
            arrayVal.set("values", values);
            ObjectNode specsNode = mapper.createObjectNode();
            specsNode.set("arrayValue", arrayVal);
            fields.set("specs", specsNode);

            root.set("fields", fields);

            String encodedId = URLEncoder.encode(product.getId(), StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/products/" + encodedId))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .method("PATCH", HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore product push notice: {}", e.getMessage());
        }
    }

    public void deleteProductFromFirestore(String productId) {
        if (!isFirebaseEnabled() || productId == null || productId.isBlank()) return;
        try {
            String encodedId = URLEncoder.encode(productId, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/products/" + encodedId))
                    .timeout(Duration.ofSeconds(8))
                    .DELETE()
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore product delete notice: {}", e.getMessage());
        }
    }

    // ==================== ADMIN LOGIN SYNC ====================

    public void syncAdminUserToFirestore(AdminUser adminUser) {
        if (!isFirebaseEnabled() || adminUser == null || adminUser.getUid() == null) return;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();
            putString(fields, "uid", nonNull(adminUser.getUid()));
            putString(fields, "email", nonNull(adminUser.getEmail()));
            putString(fields, "phoneNumber", nonNull(adminUser.getPhoneNumber()));
            putString(fields, "role", nonNull(adminUser.getRole(), "admin"));
            putString(fields, "authProvider", nonNull(adminUser.getAuthProvider(), "gmail_oauth"));
            putString(fields, "lastLoginAt", nonNull(adminUser.getLastLoginAt()));
            root.set("fields", fields);

            String encodedUid = URLEncoder.encode(adminUser.getUid(), StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/admin_users/" + encodedUid))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .method("PATCH", HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore admin user sync notice: {}", e.getMessage());
        }
    }

    public void pushLoginRequestToFirestore(AdminLoginRequest loginReq) {
        if (!isFirebaseEnabled() || loginReq == null || loginReq.getRequestId() == null) return;
        try {
            ObjectNode root = mapper.createObjectNode();
            ObjectNode fields = mapper.createObjectNode();
            putString(fields, "requestId", nonNull(loginReq.getRequestId()));
            putString(fields, "email", nonNull(loginReq.getEmail()));
            putString(fields, "status", nonNull(loginReq.getStatus(), "pending"));
            putString(fields, "uid", nonNull(loginReq.getUid()));
            putString(fields, "sessionToken", nonNull(loginReq.getSessionToken()));
            putString(fields, "createdAt", nonNull(loginReq.getCreatedAt()));
            putString(fields, "expiresAt", nonNull(loginReq.getExpiresAt()));
            putString(fields, "approvedAt", nonNull(loginReq.getApprovedAt()));
            root.set("fields", fields);

            String encodedId = URLEncoder.encode(loginReq.getRequestId(), StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseDocUrl() + "/admin_login_requests/" + encodedId))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .method("PATCH", HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(root)))
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Firestore login request sync notice: {}", e.getMessage());
        }
    }

    // ==================== HELPERS ====================

    private void putString(ObjectNode fields, String key, String value) {
        ObjectNode v = mapper.createObjectNode();
        v.put("stringValue", value);
        fields.set(key, v);
    }

    private void putBool(ObjectNode fields, String key, boolean value) {
        ObjectNode v = mapper.createObjectNode();
        v.put("booleanValue", value);
        fields.set(key, v);
    }

    private String readStr(JsonNode fields, String key, String def) {
        JsonNode node = fields.path(key);
        if (node.has("stringValue")) {
            return node.get("stringValue").asText(def);
        }
        return def;
    }

    private boolean readBool(JsonNode fields, String key, boolean def) {
        JsonNode node = fields.path(key);
        if (node.has("booleanValue")) {
            return node.get("booleanValue").asBoolean(def);
        }
        if (node.has("stringValue")) {
            return "true".equalsIgnoreCase(node.get("stringValue").asText());
        }
        return def;
    }

    private String nonNull(String s) {
        return s != null ? s : "";
    }

    private String nonNull(String s, String def) {
        return (s != null && !s.isBlank()) ? s : def;
    }
}
