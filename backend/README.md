# Lav Tech Backend (Spring Boot + MySQL + Firebase)

Standalone Spring Boot `3.5.16` REST API & Dual-Sync service for Lav Tech Security & Surveillance.

## Tech Stack
- **Java 25 LTS**
- **Spring Boot 3.5.16** (Spring Web, Spring Data JPA, Validation)
- **MySQL 8.0** (`lavtech_db`, schema in [database/schema.sql](database/schema.sql))
- **Google Firebase Firestore** (`lavtech-cdc3a`) real-time dual-sync

## Setup & Run
1. Update MySQL credentials in `src/main/resources/application.properties` (or set `MYSQL_USER` / `MYSQL_PASSWORD` environment variables).
2. Optional Admin Login Config in `src/main/resources/application.properties`:
   - `lavtech.admin.allowed-emails=lavtech25@gmail.com` (comma-separated Gmail addresses allowed to unlock `/ram`)
   - `spring.mail.password=` (16-character Google App Password for sending Email OTP codes via `smtp.gmail.com`)
3. Run the backend on port `8080`:
   ```powershell
   mvn spring-boot:run
   ```
   Or build and run the JAR:
   ```powershell
   mvn package -DskipTests
   java -jar target/lavtech-backend-1.0.0.jar
   ```
3. Verify health endpoint: `http://localhost:8080/api/health`
