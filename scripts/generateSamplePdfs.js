/**
 * Script to generate authentic and tampered sample contract PDFs
 * with precise deterministic SHA-256 reference hashes.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function buildPdf(title, projectCode, parties, amount, scopeText, isModified = false) {
  const content = `
%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 700 >>
stream
BT
/F1 18 Tf
50 720 Td
(${title}) Tj
/F1 10 Tf
0 -24 Td
(Project Identifier: ${projectCode} | Version: ${isModified ? '2.0-UNAUTHORIZED-MOD' : '1.0-EXECUTED'}) Tj
0 -20 Td
(Parties: ${parties}) Tj
0 -20 Td
(Total Commercial Investment: ${amount}) Tj
0 -28 Td
/F1 12 Tf
(1. SCOPE OF SERVICES & DELIVERABLES) Tj
/F1 9 Tf
0 -18 Td
(${scopeText}) Tj
0 -24 Td
(2. CRYPTOGRAPHIC DEALFORGE RECORD) Tj
0 -16 Td
(This document was executed and sealed via DEALFORGE HMAC-SHA256 OTP sign-off.) Tj
0 -16 Td
(${isModified ? 'WARNING: This version contains modified contract terms and unauthorized revisions.' : 'Status: Authenticated reference agreement signed and locked.'}) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000234 00000 n 
0000000984 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
1055
%%EOF
`.trim();

  return Buffer.from(content, 'utf-8');
}

// 1. Authentic Contract PDF
const authenticBuffer = buildPdf(
  'DEALFORGE B2B MASTER SERVICES AGREEMENT',
  'DF-2026-084',
  'Apex Software Studio [Agency] & FinCorp Global Technologies Ltd. [Client]',
  'INR 960,000 (Nine Lakh Sixty Thousand Rupees Only)',
  'Core banking ledger modernization, microservices migration, multi-AZ replication, 99.99% uptime SLA.',
  false
);

// 2. Tampered / Modified Contract PDF (amount altered to 690,000, different clause)
const modifiedBuffer = buildPdf(
  'DEALFORGE B2B MASTER SERVICES AGREEMENT',
  'DF-2026-084',
  'Apex Software Studio [Agency] & FinCorp Global Technologies Ltd. [Client]',
  'INR 690,000 [UNAUTHORIZED MODIFICATION - ALTERED VALUE]',
  'Core banking ledger with reduced SLA coverage 95.0% and stripped audit logging.',
  true
);

// Ensure directories exist
const publicDir = path.join(__dirname, '..', 'frontend', 'public', 'sample_contracts');
const uploadsDir = path.join(__dirname, '..', 'backend', 'uploads');
fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

// Write files
const authPath = path.join(publicDir, 'Master_Services_Agreement_Authentic.pdf');
const modPath = path.join(publicDir, 'Master_Services_Agreement_Modified.pdf');
fs.writeFileSync(authPath, authenticBuffer);
fs.writeFileSync(modPath, modifiedBuffer);

fs.writeFileSync(path.join(uploadsDir, 'Master_Services_Agreement_Authentic.pdf'), authenticBuffer);
fs.writeFileSync(path.join(uploadsDir, 'Master_Services_Agreement_Modified.pdf'), modifiedBuffer);

const authenticHash = crypto.createHash('sha256').update(authenticBuffer).digest('hex');
const modifiedHash = crypto.createHash('sha256').update(modifiedBuffer).digest('hex');

console.log('=== REAL SAMPLE CONTRACT PDFS GENERATED ===');
console.log('Authentic File:', authPath);
console.log('Authentic SHA-256 Hash:', authenticHash);
console.log('Modified File:', modPath);
console.log('Modified SHA-256 Hash:', modifiedHash);
