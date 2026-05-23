# 🏗️ Smart Plot Investment Platform (SPIP)

A full-stack real estate plot investment platform built with:
- **Backend**: Java 17 + Spring Boot 3.2 + Spring Security (JWT) + Spring Data JPA
- **Frontend**: React 18 + React Router v6 + Axios + Recharts
- **Database**: MySQL 8+

---

## 📁 Project Structure

```
spip/
├── backend/          ← Spring Boot Maven project
├── frontend/         ← React application
└── database/
    └── schema.sql    ← MySQL schema + seed data (run this FIRST)
```

---

## ✅ Prerequisites

| Tool      | Version | Download |
|-----------|---------|----------|
| Java JDK  | 17+     | https://adoptium.net |
| Maven     | 3.8+    | https://maven.apache.org |
| MySQL     | 8.0+    | https://dev.mysql.com/downloads |
| Node.js   | 18+     | https://nodejs.org |
| npm       | 9+      | comes with Node.js |

---

## 🚀 Step-by-Step Setup

### STEP 1 — MySQL Database Setup (IMPORTANT: Do this first, every time on a fresh setup)

Open **MySQL Workbench** and run the entire `database/schema.sql` file.
It will DROP and recreate `spip_db` cleanly.

File → Open SQL Script → select `database/schema.sql` → click ⚡ Execute

**Default seed accounts (auto-created by schema):**
| Role     | Email               | Password      |
|----------|---------------------|---------------|
| Admin    | admin@spip.com      | Admin@1234    |
| Builder  | builder@spip.com    | Builder@1234  |
| Customer | customer@spip.com   | Customer@1234 |

---

### STEP 2 — Configure Backend

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD   ← change this

spring.mail.username=your_gmail@gmail.com         ← required for OTP emails
spring.mail.password=your_16_char_app_password    ← required for OTP emails
```

> **📧 Setting Up OTP Email (Gmail SMTP)**
> 1. Go to https://myaccount.google.com/apppasswords (you must have 2-Step Verification enabled)
> 2. Click "Select app" → choose **Mail**, then "Select device" → **Other** → name it **SPIP**
> 3. Click **Generate** → copy the 16-character password shown
> 4. In `application.properties`, set `spring.mail.username=your_gmail@gmail.com` and `spring.mail.password=the16charpassword`
>
> **Without email configured**: OTPs are printed to the IntelliJ/terminal console as a fallback so you can still test registration and password reset locally.

---

### STEP 3 — Run Backend (Spring Boot)

**In IntelliJ IDEA:**
1. Open `backend/` as a Maven project
2. Wait for Maven to download dependencies
3. Right-click `SpipApplication.java` → Run
4. API starts at: `http://localhost:8080/api`

**Verify backend:**
```
GET http://localhost:8080/api/projects
```
Should return: `{"success":true,"data":[],...}`

---

### STEP 4 — Run Frontend (React)

Open a new terminal:
```bash
cd spip/frontend
npm install
npm start
```

Frontend opens at: **http://localhost:3000**

---

## 🔑 Default Login Credentials

| Role     | Email               | Password      |
|----------|---------------------|---------------|
| Admin    | admin@spip.com      | Admin@1234    |
| Builder  | builder@spip.com    | Builder@1234  |
| Customer | customer@spip.com   | Customer@1234 |

---

## 🔑 API Endpoints Quick Reference

### Authentication
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → returns JWT |
| POST | `/api/auth/verify-email` | Verify OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/forgot-password` | Send reset OTP |
| POST | `/api/auth/reset-password` | Reset with OTP |
| GET  | `/api/auth/me` | Get current user |

### Projects & Plots (Public)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/projects` | All active projects |
| GET | `/api/projects/{id}` | Project details |
| GET | `/api/plots?city=Bangalore&minPrice=500000` | Filter plots |
| GET | `/api/plots/{id}` | Plot details |
| POST | `/api/plots/compare` | Compare plots |

### Booking & Payment (Authenticated)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/bookings/block` | Block plot (5-min timer) |
| GET  | `/api/bookings/my` | My bookings |
| PUT  | `/api/bookings/{id}/cancel` | Cancel booking |
| POST | `/api/payments/initiate` | Pay (simulated UPI) |

### Builder (BUILDER role)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/projects` | Create project |
| POST | `/api/projects/{id}/layout` | Upload layout |
| GET  | `/api/projects/my` | My projects |

### Analytics (Public)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/analytics/roi` | ROI calculator |
| GET  | `/api/analytics/price?city=Bangalore` | Price analytics |
| GET  | `/api/analytics/heatmap?city=Bangalore` | Demand heatmap |
| GET  | `/api/analytics/recommend/{plotId}` | Investment recommendation |

---

## 🔧 Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| `Table 'spip_db.roles' doesn't exist` | Re-run `database/schema.sql` in MySQL Workbench |
| `Unknown column 'expiry_time'` | Re-run `database/schema.sql` — old schema had wrong column name |
| `Access denied for user 'root'@'localhost'` | Update `spring.datasource.password` in `application.properties` |
| `Communications link failure` | Start MySQL: `net start mysql` (Windows) |
| Port 8080 in use | Add `server.port=8081` in `application.properties` |
| `npm install` fails | Delete `node_modules/` and retry with Node 18+ |
| OTP not received | Check backend console — OTP is printed in logs |

---

## 🏗️ Architecture

```
React Frontend (port 3000)
        │  Axios + JWT
        ▼
Spring Boot (port 8080/api)
  ├── SecurityConfig      ← JWT filter, role-based auth
  ├── Controllers         ← REST endpoints
  ├── Services            ← Business logic
  ├── Repositories        ← JPA/MySQL queries
  └── Entities            ← DB mappings
        │
        ▼
MySQL Database (spip_db)
```

---

## 📦 Module Summary

| Module | Status | Key Files |
|--------|--------|-----------|
| Authentication + OTP | ✅ Complete | AuthController, AuthService, OtpService |
| Builder & KYC | ✅ Complete | BuilderController, BuilderService |
| Project Management | ✅ Complete | ProjectController, ProjectService |
| Layout Processing | ✅ Complete | LayoutProcessingService |
| Plot Marketplace | ✅ Complete | PlotController, PlotService |
| Booking Engine | ✅ Complete | BookingController, BookingService |
| Payment & Escrow | ✅ Complete | PaymentController, PaymentService |
| Legal & Compliance | ✅ Complete | LegalController, LegalService |
| Analytics | ✅ Complete | AnalyticsController, AnalyticsService |

---

Built with ❤️ using Spring Boot 3.2 + React 18
