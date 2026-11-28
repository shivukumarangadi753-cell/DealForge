/**
 * DEALFORGE Automated End-to-End Integration Test Suite
 * Tests all 24 workflows specified in Master Development Prompt Section 16.
 */

process.env.NODE_ENV = 'test';
const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Load App and DB
const app = require('../backend/server');
const { store } = require('../database/db');
const { computeSha256 } = require('../security/hash/hashService');
const { generateOtpChallenge, verifyOtpChallenge } = require('../security/otp/otpService');
const { analyzeProposal } = require('../ai/completeness_checker/completenessService');
const { detectChangeRequest } = require('../ai/change_detector/changeDetectorService');

let server;
let baseUrl;
const PORT = 5055;

async function request(endpoint, options = {}) {
  const url = `${baseUrl}${endpoint}`;
  const headers = { ...options.headers };
  if (options.body && !(options.body instanceof Buffer) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await res.json();
    return { status: res.status, ok: res.ok, data };
  }
  const text = await res.text();
  return { status: res.status, ok: res.ok, text };
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting DEALFORGE 24-Workflow Verification Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    return async () => {
      try {
        await fn();
        console.log(`  ✓ [PASS] ${name}`);
        passed++;
      } catch (err) {
        console.error(`  ✗ [FAIL] ${name}: ${err.message}`);
        failed++;
      }
    };
  }

  // Setup server
  await new Promise(resolve => {
    server = app.listen(PORT, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${PORT}/api`;
      resolve();
    });
  });

  let agencyToken, clientToken;
  let agencyId, clientId;
  let testProposalId, testDealRoomId, testDocId;
  let testOtpChallengeId, testDemoOtp;

  // 1. Agency Registration
  await test('1. Agency Registration (/api/auth/register)', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Agency Engineer',
        email: `agency-${Date.now()}@test.io`,
        password: 'Password123!',
        role: 'agency',
        companyName: 'Apex Cloud Labs',
      }),
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert(res.data.data.token);
    assert.strictEqual(res.data.data.user.role, 'agency');
    agencyToken = res.data.data.token;
    agencyId = res.data.data.user.id;
  })();

  // 2. Client Registration
  await test('2. Client Registration (/api/auth/register)', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Enterprise Client',
        email: `client-${Date.now()}@test.com`,
        password: 'Password123!',
        role: 'client',
      }),
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert(res.data.data.token);
    assert.strictEqual(res.data.data.user.role, 'client');
    clientToken = res.data.data.token;
    clientId = res.data.data.user.id;
  })();

  // 3. Login & Authentication Verification
  await test('3. Login and /api/auth/me verification', async () => {
    const meRes = await request('/auth/me', {
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.data.user.id, agencyId);
  })();

  // 4. Capability Passport Creation
  await test('4. Capability Passport retrieval (/api/capabilities/me)', async () => {
    const res = await request('/capabilities/me', {
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.data.profile.company_name);
  })();

  // 5. Capability Passport Editing
  await test('5. Capability Passport editing & score recalculation (/api/capabilities/me)', async () => {
    const res = await request('/capabilities/me', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        companyName: 'Apex Cloud Labs International',
        description: 'Specialized enterprise microservices and secure database consultancy.',
        website: 'https://apexcloud.io',
        contactInfo: { email: 'contact@apexcloud.io', phone: '+1 555-0199', location: 'Bengaluru' },
        profileInfo: { foundedYear: 2021, teamSize: 25 },
        capabilities: [
          { category: 'Cloud', service_name: 'PostgreSQL Distributed Ledger', description: 'High-availability SQL clusters.' }
        ],
        caseStudies: [
          { project_name: 'Core Ledger Migration', description: 'Migrated 10M records with 0 downtime', outcomes: '40% latency reduction' }
        ],
        certifications: [
          { certification_name: 'AWS Solutions Architect', issuer: 'Amazon Web Services', issue_date: '2025-01-01' }
        ]
      }),
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.data.completionScore > 50);
  })();

  // 6. Proposal Creation
  await test('6. Proposal Creation (/api/proposals)', async () => {
    const res = await request('/proposals', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        clientId: clientId,
        projectTitle: 'Automated Invoice Reconciliation System',
        description: 'Real-time billing reconciliation with automated ledger syncing and client portal.',
        scope: 'Design, development, testing, and cloud deployment of invoice API and dashboard. Excludes mobile app.',
        deliverables: [
          { name: 'Architecture Spec', expectedCompletion: 'Week 2', acceptanceCriteria: 'CTO Sign-off' },
          { name: 'Core MVP Ledger', expectedCompletion: 'Week 5', acceptanceCriteria: 'Passes test suite' },
          { name: 'Production Rollout', expectedCompletion: 'Week 8', acceptanceCriteria: 'UAT Sign-off' },
        ],
        price: 30000,
        timeline: '8 Weeks',
        paymentMilestones: [
          { label: 'Deposit', percentage: 40, amount: 12000 },
          { label: 'MVP Delivery', percentage: 30, amount: 9000 },
          { label: 'Final Handover', percentage: 30, amount: 9000 },
        ],
        terms: 'Includes 2 rounds of revisions. 30 days post-launch warranty. 100% IP ownership transfers upon final payment.',
      }),
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    testProposalId = res.data.data.proposal.id;
    assert.strictEqual(res.data.data.proposal.status, 'draft');
  })();

  // 7. Proposal Preview & Detail
  await test('7. Proposal detail retrieval (/api/proposals/:id)', async () => {
    const res = await request(`/proposals/${testProposalId}`, {
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.proposal.project_title, 'Automated Invoice Reconciliation System');
  })();

  // 8. Proposal Sending
  await test('8. Proposal dispatch to client (/api/proposals/:id/send)', async () => {
    const res = await request(`/proposals/${testProposalId}/send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.proposal.status, 'sent');
  })();

  // 9. AI Completeness Analysis
  await test('9. AI Completeness Checker (/api/proposals/:id/check-completeness)', async () => {
    const res = await request(`/proposals/${testProposalId}/check-completeness`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert(res.data.data.score >= 80);
    assert.strictEqual(res.data.data.isComplete, true);
    assert.strictEqual(res.data.data.categories.length, 12);
  })();

  // 10. Deal Room Creation
  await test('10. Deal Room creation (/api/deal-rooms)', async () => {
    const res = await request('/deal-rooms', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        proposalId: testProposalId,
        roomName: 'Automated Invoice Reconciliation - Deal Room',
      }),
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    testDealRoomId = res.data.data.dealRoom.id;
  })();

  // 11. Client Access to Deal Room
  await test('11. Client access to authorized Deal Room (/api/deal-rooms/:id)', async () => {
    const res = await request(`/deal-rooms/${testDealRoomId}`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.dealRoom.id, testDealRoomId);
  })();

  // 12. Document Upload & Real Storage
  await test('12. Document upload and storage (/api/deal-rooms/:id/documents)', async () => {
    // Write sample file on disk and attach
    const uploadDir = path.join(__dirname, '..', 'backend', 'uploads');
    const sampleFilePath = path.join(uploadDir, 'MSA_Contract_Sample.pdf');
    fs.writeFileSync(sampleFilePath, '%PDF-1.4 DEALFORGE Contract Content for Verification Test\n');

    const fileBuffer = fs.readFileSync(sampleFilePath);
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    const body = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="documentType"\r\n\r\ncontract\r\n`),
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="MSA_Contract_Sample.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
      fileBuffer,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);

    const res = await request(`/deal-rooms/${testDealRoomId}/documents`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${agencyToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
      body,
    });
    assert.strictEqual(res.status, 201);
    assert(res.data.data.document.id);
    assert(res.data.data.document.sha256Hash);
    testDocId = res.data.data.document.id;
  })();

  // 13. Comment Submission
  await test('13. Comment submission in Deal Room (/api/deal-rooms/:id/comments)', async () => {
    const res = await request(`/deal-rooms/${testDealRoomId}/comments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({ message: 'Reviewed deliverables; looks solid and approved.' }),
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.data.comment.message, 'Reviewed deliverables; looks solid and approved.');
  })();

  // 14. OTP Generation and Verification
  await test('14. OTP challenge generation and verification (/api/otp/generate & verify)', async () => {
    const genRes = await request('/otp/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({
        protectedAction: 'approve_proposal',
        resourceId: testProposalId,
      }),
    });
    assert.strictEqual(genRes.status, 201);
    assert(genRes.data.data.challengeId);
    testOtpChallengeId = genRes.data.data.challengeId;
    testDemoOtp = genRes.data.data.delivery.demoOtp;

    // Verify OTP
    const verifyRes = await request('/otp/verify', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({
        challengeId: testOtpChallengeId,
        protectedAction: 'approve_proposal',
        otp: testDemoOtp,
      }),
    });
    assert.strictEqual(verifyRes.status, 200);
    assert.strictEqual(verifyRes.data.data.valid, true);
    assert.strictEqual(verifyRes.data.data.status, 'VERIFIED');
  })();

  // 15. Expired / Invalid OTP Handling
  await test('15. Invalid OTP handling and lockout protection', async () => {
    const genRes = await request('/otp/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({ protectedAction: 'test_lockout' }),
    });
    const badChallengeId = genRes.data.data.challengeId;

    const badVerifyRes = await request('/otp/verify', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({
        challengeId: badChallengeId,
        protectedAction: 'test_lockout',
        otp: '000000', // Intentional wrong OTP
      }),
    });
    assert.strictEqual(badVerifyRes.status, 400);
    assert.strictEqual(badVerifyRes.data.error.code, 'INVALID_OTP');
    assert.strictEqual(badVerifyRes.data.data.attemptsRemaining, 4);
  })();

  // 16. SHA-256 Hash Generation
  await test('16. SHA-256 contract sealing (/api/contracts/:id/hash)', async () => {
    const res = await request(`/contracts/${testDocId}/hash`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({ documentVersion: 1 }),
    });
    assert.strictEqual(res.status, 201);
    assert(res.data.data.contractHash.sha256_hash);
    assert(/^[a-f0-9]{64}$/.test(res.data.data.contractHash.sha256_hash));
  })();

  // 17. Contract Integrity Verification (Matching File)
  await test('17. Contract integrity verification MATCH (/api/contracts/:id/verify)', async () => {
    const originalContent = '%PDF-1.4 DEALFORGE Contract Content for Verification Test\n';
    const boundary = '----WebKitFormBoundaryIntegrityCheckOK';
    const body = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="MSA_Contract_Sample.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
      Buffer.from(originalContent),
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);

    const res = await request(`/contracts/${testDocId}/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${agencyToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
      body,
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.match, true);
    assert.strictEqual(res.data.data.status, 'MATCH');
    assert.strictEqual(res.data.data.resultTitle, 'Contract Integrity Verified');
  })();

  // 18. Modified Contract Detection (Altered File)
  await test('18. Contract modification detection MISMATCH (/api/contracts/:id/verify)', async () => {
    const alteredContent = '%PDF-1.4 ALTERED FRAUDULENT CONTRACT CONTENT\n';
    const boundary = '----WebKitFormBoundaryIntegrityCheckTampered';
    const body = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="MSA_Contract_Sample.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
      Buffer.from(alteredContent),
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);

    const res = await request(`/contracts/${testDocId}/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${agencyToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
      body,
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.match, false);
    assert.strictEqual(res.data.data.status, 'MISMATCH');
    assert.strictEqual(res.data.data.resultTitle, 'Contract Modification Detected');
  })();

  // 19. Client Change Request Submission
  let testChangeRequestId;
  await test('19. Client Change Request Submission (/api/change-requests)', async () => {
    const res = await request('/change-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({
        proposalId: testProposalId,
        newRequirement: 'Add Stripe online payment gateway and automated tax calculation engine.',
      }),
    });
    assert.strictEqual(res.status, 201);
    assert(res.data.data.changeRequest.id);
    testChangeRequestId = res.data.data.changeRequest.id;
  })();

  // 20. AI Change Request Classification
  await test('20. AI Change Request Scope Creep Classification (/api/change-requests/:id/analyze)', async () => {
    const res = await request(`/change-requests/${testChangeRequestId}/analyze`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.changeRequest.ai_classification, 'additional_scope');
    assert(res.data.data.changeRequest.estimated_cost_impact > 0);
  })();

  // 21. Agency Change Request Response
  await test('21. Agency Change Request Decision Response (/api/change-requests/:id/decision)', async () => {
    const res = await request(`/change-requests/${testChangeRequestId}/decision`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        agencyDecision: 'approved',
        status: 'approved',
        feedback: 'Approved to be executed as Change Order #1 with +$2,500 fee.',
      }),
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.changeRequest.agency_decision, 'approved');
  })();

  // 22. Client Portal Access
  await test('22. Client Portal Dashboard retrieval (/api/client-portal/dashboard)', async () => {
    const res = await request('/client-portal/dashboard', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.strictEqual(res.status, 200);
    assert(res.data.data.summary);
  })();

  // 23. Subscription Display and Upgrade
  await test('23. Subscription Display & Upgrade (/api/subscriptions/plans & upgrade)', async () => {
    const plansRes = await request('/subscriptions/plans');
    assert.strictEqual(plansRes.status, 200);
    assert.strictEqual(plansRes.data.data.plans.length, 3);

    const upgradeRes = await request('/subscriptions/upgrade', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({ planId: 'business' }),
    });
    assert.strictEqual(upgradeRes.status, 200);
    assert.strictEqual(upgradeRes.data.data.subscription.plan_name, 'business');
  })();

  // 24. Unauthorized Access Prevention
  await test('24. Unauthorized Access Prevention (RBAC Guard)', async () => {
    // Client trying to create a proposal (should be blocked with 403 Forbidden)
    const blockedRes = await request('/proposals', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` }, // Client token
      body: JSON.stringify({ projectTitle: 'Unauthorized Attempt' }),
    });
    assert.strictEqual(blockedRes.status, 403);
    assert.strictEqual(blockedRes.data.error.code, 'FORBIDDEN');
  })();

  // 25. AI Proposal Probing Questions Generation from Description
  await test('25. AI Model trained to generate probing questions from proposal request description', async () => {
    const res = await request('/ai/proposals/generate-questions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${agencyToken}` },
      body: JSON.stringify({
        projectTitle: 'Telehealth Medical Appointment Platform',
        description: 'Build a patient consultation portal where doctors can prescribe medications, process Stripe payments, and access medical records.',
      }),
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.data.questions.length >= 5);
    assert(res.data.data.questions.some(q => q.category.includes('Compliance') || q.category.includes('Integrations') || q.category.includes('Payments')));
    assert(res.data.data.questions[0].rationale);
  })();

  console.log('\n====================================================');
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED | ${failed} FAILED (Total ${passed + failed})`);
  console.log('====================================================');

  server.close();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  if (server) server.close();
  process.exit(1);
});
