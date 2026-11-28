# DEALFORGE API Documentation

DEALFORGE REST API Architecture & Single Source of Truth.

Base URL: `http://localhost:5000/api`

---

## 1. Authentication & Session

### `POST /api/auth/register`
Creates an Agency or Client user.
- **Body**: `{ "name": string, "email": string, "password": string (min 8 chars), "role": "agency"|"client", "companyName"?: string }`
- **Response**: `201 Created` with JWT token and user profile.

### `POST /api/auth/login`
Authenticates with email and password.
- **Body**: `{ "email": string, "password": string }`
- **Response**: `200 OK` with JWT token and user object.

### `GET /api/auth/me`
Resolves current user identity, agency profile ID, and subscription tier from token.
- **Header**: `Authorization: Bearer <jwt>`
- **Response**: `200 OK`

---

## 2. Feature 1: Capability Passport

### `GET /api/capabilities/me`
Retrieves agency profile, technical capability items, case studies, certifications, and completion percentage score.
- **Role**: `agency`

### `PUT /api/capabilities/me`
Updates agency company details, technical capabilities, case studies, and certifications.
- **Role**: `agency`
- **Body**: `{ "companyName": string, "description": string, "website": string, "contactInfo": object, "profileInfo": object, "capabilities": array, "caseStudies": array, "certifications": array }`

### `GET /api/capabilities/:id`
Public/shareable agency capability passport view.

---

## 3. Feature 2: Proposals

### `POST /api/proposals`
Creates a structured commercial proposal.
- **Role**: `agency`
- **Body**:
```json
{
  "clientId": "uuid",
  "projectTitle": "string",
  "description": "string",
  "scope": "string",
  "deliverables": [
    { "name": "Architecture Spec", "description": "...", "expectedCompletion": "Week 2", "acceptanceCriteria": "..." }
  ],
  "price": 35000,
  "timeline": "8 Weeks",
  "paymentMilestones": [
    { "label": "Deposit", "percentage": 40, "amount": 14000 }
  ],
  "terms": "..."
}
```

### `GET /api/proposals`
Lists proposals authored by agency or received by client. Supports `?status=accepted|sent|draft`.

### `GET /api/proposals/:id`
Retrieves proposal with enriched client, agency, and deal room metadata.

### `POST /api/proposals/:id/send`
Dispatches proposal from `draft` to `sent` status.

### `POST /api/proposals/:id/decision`
Records client approval or revision request.
- **Role**: `client`
- **Body**: `{ "decision": "accepted"|"rejected"|"changes_requested", "otpChallengeId"?: "uuid", "comment"?: string }`
- **Behavior**: When `accepted`, automatically initializes the project's Digital Deal Room!

---

## 4. Feature 6: AI Requirement Completeness Checker

### `POST /api/proposals/:id/check-completeness`
### `POST /api/ai/completeness/analyze`
Evaluates proposal across 12 commercial dimensions:
1. `project_description`
2. `business_objectives`
3. `scope_of_work`
4. `deliverables`
5. `technical_requirements`
6. `pricing`
7. `payment_milestones`
8. `timeline`
9. `revision_limits`
10. `maintenance_support`
11. `ip_ownership`
12. `acceptance_criteria`

**Response Structure**:
```json
{
  "score": 88,
  "isComplete": true,
  "advisoryNotice": "The completeness score is advisory and does not constitute a legal certification.",
  "categories": [
    { "id": "deliverables", "name": "Defined Deliverables", "status": "Complete", "score": 12, "feedback": "..." }
  ],
  "missingInformation": [],
  "risks": [],
  "suggestedImprovements": [],
  "recommendedQuestions": [],
  "engine": "gemini-1.5-flash" | "dealforge_heuristic_engine"
}
```

---

## 5. Feature 3: Digital Deal Rooms

### `POST /api/deal-rooms`
Creates deal room linked to proposal.

### `GET /api/deal-rooms`
Lists active deal rooms where user is an authorized member.

### `GET /api/deal-rooms/:id`
Detailed deal room payload: proposal, documents, threaded comments, members, and audit trail.

### `POST /api/deal-rooms/:id/documents`
Multipart file upload (`file`, `documentType`). Uploads actual file, saves storage path in `documents` table, and automatically registers SHA-256 seal in `contract_hashes` table.

### `GET /api/deal-rooms/:id/documents/:docId/download`
Downloads the actual file from disk with original filename and Content-Disposition headers.

### `POST /api/deal-rooms/:id/comments`
Posts negotiation message in deal room discussion.

---

## 6. Feature 4: Simulated OTP Verification

### `POST /api/otp/generate`
Generates cryptographically random 6-digit OTP, stores salted HMAC-SHA256 hash in `otp_challenges` table with 5-minute expiry.
- **Body**: `{ "protectedAction": "approve_proposal", "resourceId"?: "uuid" }`
- **Response**: Exposes `delivery.demoOtp` in demo mode.

### `POST /api/otp/verify`
Timing-safe verification of 6-digit OTP against salted hash. Tracks attempt counts (max 5) and expiration.

### `POST /api/otp/resend`
Enforces 30-second cooldown and generates fresh code.

---

## 7. Feature 5: SHA-256 Contract Verification

### `GET /api/contracts`
Lists all sealed contract documents and their latest SHA-256 reference hashes.

### `POST /api/contracts/:id/hash`
Calculates SHA-256 hash over document storage file stream and records in `contract_hashes` table.

### `POST /api/contracts/:id/verify`
Accepts uploaded document, calculates SHA-256 digest, and performs timing-safe comparison against stored reference.
- **Result States**:
  - `MATCH`: "Contract Integrity Verified"
  - `MISMATCH`: "Contract Modification Detected"

---

## 8. Feature 7: Intelligent Change Request Detector

### `POST /api/change-requests`
Submits a client post-approval requirement change. Automatically triggers initial AI detection.

### `POST /api/change-requests/:id/analyze`
Compares client requirement with original approved scope & deliverables.
- **Classifications**:
  - `already_included` (Covered by approved deliverables)
  - `additional_scope` (Billable scope addition)
  - `needs_clarification` (Ambiguous request)
- **Response**:
  - `explanation`
  - `matchingOriginalScopeItems`
  - `newRequirementsDetected`
  - `clarificationQuestions`
  - `suggestedAgencyAction`
  - `estimatedCostImpact`
  - `estimatedTimelineImpact`
  - `confidenceLevel`

### `POST /api/change-requests/:id/decision`
Agency human review: `approved`, `rejected`, or `negotiating`.

---

## 9. Feature 8: Simplified Client Portal

### `GET /api/client-portal/dashboard`
Summary metrics for client: active projects, proposals awaiting approval, open change requests, recent updates.

### `GET /api/client-portal/proposals`
Client proposals list.

### `GET /api/client-portal/deal-rooms`
Client deal rooms list.

---

## 10. Subscriptions & Pricing

### `GET /api/subscriptions/plans`
Returns the 3 SaaS plans: Starter (Free), Professional (₹799/mo), Business (₹2,499/mo).

### `GET /api/subscriptions/current`
Returns authenticated user's active subscription.

### `POST /api/subscriptions/upgrade`
Simulated upgrade workflow activating target tier entitlements.
