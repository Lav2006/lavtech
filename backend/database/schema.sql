-- Lav Tech Security & Electronics - MySQL 8.0 Database Schema
CREATE DATABASE IF NOT EXISTS lavtech_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lavtech_db;

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(100) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  category_label VARCHAR(100) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  description TEXT,
  specs_json TEXT,
  image VARCHAR(500),
  badge VARCHAR(100),
  created_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inquiries (
  id VARCHAR(100) NOT NULL PRIMARY KEY,
  firebase_doc_id VARCHAR(128),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50) NOT NULL,
  service VARCHAR(255),
  message TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'new',
  created_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS announcement_settings (
  id VARCHAR(50) NOT NULL PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  badge VARCHAR(120),
  message TEXT NOT NULL,
  link_text VARCHAR(120),
  link_url VARCHAR(255),
  theme VARCHAR(50) DEFAULT 'amber',
  bg_color VARCHAR(30) DEFAULT '#f59e0b',
  text_color VARCHAR(30) DEFAULT 'auto',
  font_size VARCHAR(20) DEFAULT 'sm',
  font_family VARCHAR(20) DEFAULT 'sans',
  font_weight VARCHAR(20) DEFAULT 'semibold',
  updated_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_users (
  uid VARCHAR(128) NOT NULL PRIMARY KEY,
  email VARCHAR(255),
  phone_number VARCHAR(50),
  role VARCHAR(50) DEFAULT 'admin',
  auth_provider VARCHAR(64) DEFAULT 'firebase_email_link',
  last_login_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_login_requests (
  request_id VARCHAR(128) NOT NULL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  uid VARCHAR(128),
  session_token VARCHAR(128),
  created_at VARCHAR(64) NOT NULL,
  expires_at VARCHAR(64) NOT NULL,
  approved_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
