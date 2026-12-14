# Lav Tech Frontend (Angular + Tailwind CSS + Firebase)

Standalone Angular `22` SPA for Lav Tech Security & Surveillance.

## Routes
- `/` — Home, Hero, Services, Authorized Brands, Featured Products, Founder Bio
- `/products` — Searchable & Filterable Hardware Catalog
- `/about` — About Lav Tech & Founder Lav Hemant Jawale
- `/contact` — Customer Quote & Inquiry Form
- `/ram` — Protected RAM Admin Console (Firebase Phone OTP + Leads, Products, Live Banner, DB Health)

## Setup & Run
1. Install dependencies (if not already installed):
   ```powershell
   npm install
   ```
2. Ensure the Spring Boot backend is running on `http://localhost:8080` (`proxy.conf.json` forwards `/api/*` automatically).
3. Start the Angular dev server on `http://localhost:8081`:
   ```powershell
   npm start
   ```
4. Build production bundle:
   ```powershell
   npm run build
   ```
