# DEALFORGE End-to-End Demonstration Walkthrough

Follow this 12-step guide to demonstrate the complete DEALFORGE application to hackathon judges.

---

## Pre-configured Demo Accounts

| Role | Email | Password | Organization |
|---|---|---|---|
| **Agency** | `agency@dealforge.io` | `Password123!` | Nexus Cloud Technologies (Aarav Mehta) |
| **Client** | `client@acmecorp.com` | `Password123!` | Acme Corporation (Sarah Jenkins) |

*(Quick-switch demo buttons are also present on the landing page and navbar for seamless navigation during presentations).*

---

## 12-Step Demonstration Script

### STEP 1: Agency Login
1. Navigate to `http://localhost:3000` (or `http://localhost:5000`).
2. Click **"Launch as Agency (Aarav Mehta)"** or log in with `agency@dealforge.io`.
3. Arrive on the **Agency Command Center** displaying proposal KPIs, deal room counters, and audit logs.

### STEP 2: Capability Passport
1. Click **Capability Passport** in the sidebar.
2. Review the company profile, technical competency categories (Backend, Frontend, DevOps), verified case studies, and AWS certifications.
3. Observe the live **Completion Score Meter** (85%+).
4. Click **"Shareable Preview"** to view the client-facing digital portfolio modal.

### STEP 3: Proposal Creation
1. Click **Proposals** -> **"New Proposal"** (or use the top quick action).
2. Step through the 7-step wizard:
   - **Step 1**: Select client `Sarah Jenkins (Acme Corp)`, enter project title.
   - **Step 2**: Review project overview & business objectives.
   - **Step 3**: Review technical scope and explicit exclusions.
   - **Step 4**: Review defined deliverables with acceptance criteria.
   - **Step 5**: Review commercial fee ($35,000) and 100% milestone schedule.
   - **Step 6**: Set timeline (8 Weeks).
   - **Step 7**: Terms, 2 revision rounds, warranty, and IP transfer terms.
3. Click **"Save as Draft"**.

### STEP 4: AI Requirement Completeness Checker
1. From the proposal details page, click **"AI Completeness Check"** (or select **Completeness AI** in the sidebar).
2. Click **"Run Completeness Audit"**.
3. Watch the animated scanner evaluate all 12 commercial dimensions.
4. Review:
   - Overall score (e.g., 88/100).
   - Category checklist (12 categories).
   - Missing information panel.
   - Commercial risks identified.
   - Actionable suggested improvements and recommended client questions.
5. *(Optional)* Switch to "Test Custom Scope Text" tab and paste `"Develop a website for ₹50,000"` to show how the AI detects missing milestones, undefined deliverables, and missing acceptance criteria!

### STEP 5: Send Proposal to Client
1. Return to the proposal view.
2. Click **"Send to Client"**.
3. Status updates from `draft` to `sent` and an immutable audit log entry is recorded.

### STEP 6: Client Portal & Proposal Review
1. Use the Navbar quick-switch button to click **"Client View"** (or sign in as `client@acmecorp.com`).
2. Arrive on the **Simplified Client Portal**.
3. Click **"Review & Authorize"** on the received proposal.
4. Review the document layout and printable milestone schedule.

### STEP 7: OTP Protected Authorization
1. Click **"Accept & Authorize (OTP)"**.
2. The simulated 6-digit OTP verification modal appears.
3. Notice the clearly marked simulated delivery code (e.g. `482913`) and expiration countdown.
4. Click **"Auto-fill"** or enter the 6 digits and click **"Confirm & Authorize"**.
5. The proposal transitions to `accepted` and a Digital Deal Room is automatically established!

### STEP 8: Digital Deal Room Collaboration
1. Click **"Open Deal Room"**.
2. Navigate across the 5 workspace tabs:
   - **Overview**: Room members and project parameters.
   - **Approved Proposal**: Underlying scope baseline.
   - **Documents**: Upload contracts, specifications, and NDAs.
   - **Discussion**: Post messages between agency and client.
   - **Activity Trail**: Complete audit log.

### STEP 9: SHA-256 Contract Sealing & Integrity Verification
1. Navigate to **Contract Verify** in the sidebar.
2. Review the list of sealed contract reference hashes (64-character SHA-256 digests).
3. Select `Master_Services_Agreement_Signed.pdf` and upload the matching contract file.
4. Click **"Run Integrity Comparison"**.
5. Observe the green result: **"Contract Integrity Verified"** with matching digests.
6. Now upload any modified or different file:
7. Observe the red result: **"Contract Modification Detected"** with cryptographic proof of divergence!
8. Point out the clear legal disclaimer displayed on the page.

### STEP 10: Client Submits Scope Change Request
1. Click **Change Requests** in the sidebar.
2. Click **"Submit New Requirement"**.
3. Select the active project and enter a new out-of-scope requirement:
   `"Add Stripe online payment gateway and shopping cart with multi-currency taxes."`
4. Click **"Submit & Run AI Audit"**.

### STEP 11: AI Scope Creep Detection
1. Observe the AI change request detector output:
   - Classification: **ADDITIONAL SCOPE**
   - Explanation: Identifies that payment gateways and tax engines were not part of the approved baseline.
   - Estimated Cost Impact: +$2,500.
   - Timeline Impact: +1-2 weeks.
   - Recommended clarification questions for client.
2. *(Optional)* Submit another requirement: `"Add login page with email and password"` to see it classify as **ALREADY INCLUDED in Scope** ($0 impact).

### STEP 12: Agency Human Review & Pricing Plans
1. Click **"Review & Decide"** as Agency.
2. Approve the change request with an explanatory note to issue Change Order #1.
3. Visit **Subscriptions** in the sidebar to show the 3 SaaS plans (Starter, Professional ₹799/mo, Business ₹2,499/mo) and demonstrate the simulated upgrade workflow.

---
**Demonstration successfully completed! All 8 features integrated and proven functional.**
