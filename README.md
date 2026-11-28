# DEALFORGE — Unified B2B Agency & Client Collaboration SaaS Platform

> **DEALFORGE** is a full-stack, enterprise-grade B2B SaaS platform that bridges the communication, contracting, and scope management divide between IT agencies and their clients. It connects agency capability discovery, commercial proposal authoring, AI-powered proposal auditing, digital deal rooms, cryptographic contract integrity verification, and intelligent change request detection.

---

## Architecture Overview

- **Frontend**: React 18, Vite, React Router v6, Lucide Icons, Custom Enterprise Design System (Navy `#14243A`, Blue `#3267D6`, Teal `#19A7A0`).
- **Backend**: Node.js, Express.js, REST API architecture, JWT authentication, Bcrypt/Scrypt password hashing, Multer file handling.
- **Database**: PostgreSQL 16 schema (`database/schema/schema.sql`) with dual-mode connectivity: connects directly to Postgres via `pg.Pool`, or operates on embedded transactional schema storage with seeded realistic B2B data.
- **AI Modules**:
  - `ai/completeness_checker/completenessService.js`: 12-dimensional proposal completeness auditor (Gemini 1.5 + Semantic heuristic engine fallback).
  - `ai/change_detector/changeDetectorService.js`: Scope creep classifier (Already Included / Additional Scope / Needs Clarification).
- **Security Mechanisms**:
  - Salted HMAC-SHA256 OTP challenges with 5-minute expiry and attempt limit lockouts.
  - SHA-256 cryptographic bitstream hashing for contract tamper detection using Node.js crypto.

---

## The Eight Core Features

| # | Feature | Status | Description |
|---|---|---|---|
| **1** | **Capability Passport** | **Completed** | Agency technical portfolio, competency categories, case studies, accreditations, and live readiness meter. |
| **2** | **Proposal Builder** | **Completed** | 7-step commercial proposal wizard with structured deliverables, 100% milestone validation, and printable exports. |
| **3** | **Digital Deal Room** | **Completed** | Shared 5-tab workspace with real document storage & downloads, threaded discussion comments, and audit logs. |
| **4** | **Simulated OTP Security** | **Completed** | 6-digit OTP verification protecting proposal authorizations, with simulated sandbox delivery and rate limits. |
| **5** | **SHA-256 Contract Verification**| **Completed** | Cryptographic integrity verification comparing uploaded files against trusted reference hashes (Match vs Tampered). |
| **6** | **AI Proposal Completeness** | **Completed** | 12-category commercial proposal audit identifying missing scope, delivery risks, and recommended improvements. |
| **7** | **Intelligent Change Detector**| **Completed** | Classifies client post-approval requests: Already Included, Additional Scope, or Needs Clarification with cost/time impact. |
| **8** | **Simplified Client Portal** | **Completed** | Non-technical portal for clients to review proposals, authorize with OTP, access deal rooms, and submit scope changes. |

---

## Quick Start & Running the Application

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Installation
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 3. Build & Run
```bash
# Build production frontend
npm run build:frontend

# Start unified server on http://localhost:5000
npm start
```

Or run frontend in Vite development mode with hot reload:
```bash
# Terminal 1: Backend API server
npm run dev

# Terminal 2: Vite dev server on http://localhost:3000
cd frontend && npm run dev
```

### 4. Run Automated Integration Tests (24 Workflows)
```bash
npm test
```
*Result: 24 PASSED | 0 FAILED across all 24 Master Prompt workflows.*

---

## Demo Accounts

| Role | Email | Password | Organization |
|---|---|---|---|
| **Agency Admin** | `agency@dealforge.io` | `Password123!` | Nexus Cloud Technologies (Aarav Mehta) |
| **Client** | `client@acmecorp.com` | `Password123!` | Acme Corporation (Sarah Jenkins) |

*(Quick-switch demo buttons are also present on the landing page and navbar for seamless navigation during presentations).*

---

## Documentation
- [API Documentation](file:///c:/Users/ShivuKumar/Downloads/rghackfest/docs/API_DOCUMENTATION.md)
- [Demonstration Walkthrough](file:///c:/Users/ShivuKumar/Downloads/rghackfest/docs/DEMO_WALKTHROUGH.md)
- [Database Schema (16 Entities)](file:///c:/Users/ShivuKumar/Downloads/rghackfest/database/schema/schema.sql)
