# PARTSPHERE — Local Setup Guide

## 1. Required Software & Verified Versions

| Tool | Verified Version on This Machine |
| --- | --- |
| PHP | `8.2.29` (CLI & WAMP64, with `pdo_mysql`, `mysqli`, `pdo_sqlite`, `mbstring`, `openssl`, `curl`, `gd`, `intl`, `zip`, `fileinfo`, `bcmath`) |
| Composer | `2.10.2` |
| Node.js | `v25.9.0` |
| npm | `11.12.1` |
| MySQL (WAMP64) | `8.4.7` (`wampmysqld64`, port `3306`) |

---

## 2. Start WAMP / MySQL & Create Database

1. Open **WAMP64** (or start the service from an elevated PowerShell window):
   ```powershell
   Start-Service wampmysqld64
   ```
2. Verify MySQL is listening on `127.0.0.1:3306` and create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS partsphere
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
   *(All migrations force `ENGINE=InnoDB` via `backend/config/database.php`, even when WAMP64 defaults to `MyISAM`.)*

---

## 3. Backend Setup (`backend/`)

1. Copy `.env.example` to `.env` if not already present:
   ```powershell
   cd "D:\New Pcs\partsphere\backend"
   Copy-Item .env.example .env
   ```
2. Edit `backend/.env` with your local MySQL credentials, Super Admin seeder values, and OTP settings:
   ```env
   APP_NAME=PARTSPHERE
   APP_ENV=local
   APP_URL=http://127.0.0.1:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=partsphere
   DB_USERNAME=root
   DB_PASSWORD=

   FILESYSTEM_DISK=private
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

   # OTP SMS Settings (local_test is blocked automatically in production)
   OTP_SMS_DRIVER=local_test
   OTP_ALLOW_LOCAL_TEST=true
   OTP_EXPIRY_MINUTES=5
   OTP_MAX_ATTEMPTS=5
   OTP_RESEND_COOLDOWN_SECONDS=60
   OTP_SMS_ENDPOINT=
   OTP_SMS_API_KEY=
   OTP_SMS_SENDER_ID=PRTSPH

   # Set your own strong password before seeding
   SEED_ADMIN_NAME="PARTSPHERE Super Admin"
   SEED_ADMIN_EMAIL=admin@partsphere.local
   SEED_ADMIN_MOBILE=9999999999
   SEED_ADMIN_PASSWORD=<choose-your-own-password>
   ```
3. Install dependencies, generate key (if blank), migrate, and seed:
   ```powershell
   composer install
   php artisan key:generate
   php artisan migrate --seed
   ```
4. Start the Laravel API server:
   ```powershell
   php artisan serve
   ```
5. Verify API Health Check in browser or curl:
   - **`http://127.0.0.1:8000/api/v1/health`**

### Where Local Test OTP Codes Appear
When `APP_ENV=local`, `OTP_SMS_DRIVER=local_test`, and `OTP_ALLOW_LOCAL_TEST=true`, OTP codes are written to **`backend/storage/logs/otp-local.log`** (gitignored). They are **never** returned in API responses or allowed in production. For production, set `OTP_SMS_DRIVER=http` with real SMS gateway credentials.

---

## 4. Frontend Setup (`frontend/`)

1. Install packages and start Vite dev server:
   ```powershell
   cd "D:\New Pcs\partsphere\frontend"
   npm install
   npm run dev
   ```
2. Open **`http://localhost:5173`** (note: use `localhost` or HTTPS so browser `getUserMedia()` live camera capture runs in a secure context!).
   - Vite automatically proxies `/api` requests to `http://127.0.0.1:8000`.
   - Login: `http://localhost:5173/login`
   - Technician Registration: `http://localhost:5173/register`

---

## 5. Common Errors & Fixes

| Error | Fix |
| --- | --- |
| `SQLSTATE[HY000] [2002]` connection refused | Start WAMP64 / `wampmysqld64` and confirm port `3306` is listening. |
| `Specified key was too long` or MyISAM tables created | Ensure `'engine' => 'InnoDB'` is set in `backend/config/database.php` (already applied). |
| `503 SMS OTP provider is not configured` | Set `OTP_SMS_DRIVER=local_test` and `OTP_ALLOW_LOCAL_TEST=true` for local dev, OR `OTP_SMS_DRIVER=http` with real gateway credentials. |
| `Camera unavailable / insecure context` | Open the app via `http://localhost:5173` (not a raw LAN IP over HTTP) or use HTTPS. |
| `CORS` error from custom port | Add your frontend origin to `CORS_ALLOWED_ORIGINS` in `backend/.env` and run `php artisan config:clear`. |
