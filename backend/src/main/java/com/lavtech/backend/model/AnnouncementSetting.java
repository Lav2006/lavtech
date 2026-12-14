package com.lavtech.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "announcement_settings")
public class AnnouncementSetting {

    @Id
    @Column(length = 50)
    private String id = "announcement";

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(length = 120)
    private String badge = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message = "Welcome to Lav Tech";

    @Column(name = "link_text", length = 120)
    private String linkText = "";

    @Column(name = "link_url", length = 255)
    private String linkUrl = "/contact";

    @Column(length = 50)
    private String theme = "amber";

    @Column(name = "bg_color", length = 30)
    private String bgColor = "#f59e0b";

    @Column(name = "text_color", length = 30)
    private String textColor = "auto";

    @Column(name = "font_size", length = 20)
    private String fontSize = "sm";

    @Column(name = "font_family", length = 20)
    private String fontFamily = "sans";

    @Column(name = "font_weight", length = 20)
    private String fontWeight = "semibold";

    @Column(name = "updated_at", length = 64)
    private String updatedAt;

    public AnnouncementSetting() {}

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getBadge() {
        return badge;
    }

    public void setBadge(String badge) {
        this.badge = badge;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getLinkText() {
        return linkText;
    }

    public void setLinkText(String linkText) {
        this.linkText = linkText;
    }

    public String getLinkUrl() {
        return linkUrl;
    }

    public void setLinkUrl(String linkUrl) {
        this.linkUrl = linkUrl;
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getBgColor() {
        return bgColor;
    }

    public void setBgColor(String bgColor) {
        this.bgColor = bgColor;
    }

    public String getTextColor() {
        return textColor;
    }

    public void setTextColor(String textColor) {
        this.textColor = textColor;
    }

    public String getFontSize() {
        return fontSize;
    }

    public void setFontSize(String fontSize) {
        this.fontSize = fontSize;
    }

    public String getFontFamily() {
        return fontFamily;
    }

    public void setFontFamily(String fontFamily) {
        this.fontFamily = fontFamily;
    }

    public String getFontWeight() {
        return fontWeight;
    }

    public void setFontWeight(String fontWeight) {
        this.fontWeight = fontWeight;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }
}
