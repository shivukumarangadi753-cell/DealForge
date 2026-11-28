/**
 * DEALFORGE Security - SHA-256 Contract Hash & Integrity Service
 * Calculates SHA-256 digests over actual file content streams/buffers using Node.js crypto.
 * Verifies document integrity against trusted stored reference hashes.
 *
 * IMPORTANT:
 * SHA-256 verifies file integrity against a trusted stored reference.
 * It does not prove who signed the contract or whether the agreement is legally valid.
 */

const crypto = require('crypto');
const fs = require('fs');
const { store, saveDevStore } = require('../../database/db');

const DISCLAIMER = 'SHA-256 verifies file integrity against a trusted stored reference only; it does not prove signer identity or legal validity.';

/**
 * Compute SHA-256 hash of a file path or buffer
 */
function computeSha256(input) {
  if (Buffer.isBuffer(input)) {
    return crypto.createHash('sha256').update(input).digest('hex');
  }
  if (typeof input === 'string') {
    if (fs.existsSync(input)) {
      const buffer = fs.readFileSync(input);
      return crypto.createHash('sha256').update(buffer).digest('hex');
    }
    // String content
    return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
  }
  throw new Error('Invalid input for SHA-256 calculation');
}

/**
 * Register trusted reference hash for a contract document
 */
async function recordContractHash(documentId, userId, filePathOrBuffer, version = 1) {
  const document = store.documents.find(d => d.id === documentId);
  if (!document) {
    throw new Error('Document not found');
  }

  const sha256Hash = computeSha256(filePathOrBuffer || document.storage_path);

  // Check existing version
  let hashRecord = store.contract_hashes.find(
    h => h.document_id === documentId && h.document_version === version
  );

  if (hashRecord) {
    hashRecord.sha256_hash = sha256Hash;
    hashRecord.created_at = new Date().toISOString();
  } else {
    hashRecord = {
      id: crypto.randomUUID(),
      document_id: documentId,
      created_by: userId,
      sha256_hash: sha256Hash,
      document_version: version,
      created_at: new Date().toISOString(),
    };
    store.contract_hashes.push(hashRecord);
  }

  // Log activity
  store.activity_logs.push({
    id: crypto.randomUUID(),
    user_id: userId,
    room_id: document.room_id,
    activity_type: 'CONTRACT_HASH_SEALED',
    description: `Sealed document "${document.file_name}" v${version} with SHA-256: ${sha256Hash.slice(0, 16)}...`,
    metadata: {
      documentId,
      documentVersion: version,
      sha256Hash,
    },
    created_at: new Date().toISOString(),
  });

  saveDevStore();

  return {
    contractHash: hashRecord,
    disclaimer: DISCLAIMER,
  };
}

/**
 * Verify an uploaded file against the stored contract reference hash
 */
async function verifyContractFile(documentId, uploadedFileBuffer) {
  const document = store.documents.find(d => d.id === documentId);
  if (!document) {
    return {
      success: false,
      error: { code: 'NOT_FOUND', message: 'Target document not found.' },
    };
  }

  // Get latest contract hash record for this document
  const hashes = store.contract_hashes
    .filter(h => h.document_id === documentId)
    .sort((a, b) => b.document_version - a.document_version);

  if (hashes.length === 0) {
    return {
      success: false,
      error: { code: 'NO_REFERENCE_HASH', message: 'No reference hash found for this document.' },
    };
  }

  const referenceRecord = hashes[0];
  const computedHash = computeSha256(uploadedFileBuffer);
  const storedHash = referenceRecord.sha256_hash;

  // Use timingSafeEqual to avoid timing side-channels
  const match = crypto.timingSafeEqual(
    Buffer.from(computedHash, 'hex'),
    Buffer.from(storedHash, 'hex')
  );

  return {
    success: true,
    data: {
      match,
      status: match ? 'MATCH' : 'MISMATCH',
      resultTitle: match ? 'Contract Integrity Verified' : 'Contract Modification Detected',
      message: match
        ? 'The uploaded file bitstream matches the trusted reference hash exactly. No alterations detected.'
        : 'The uploaded file cryptographic digest differs from the stored reference. The file content has been altered.',
      documentId,
      documentName: document.file_name,
      documentVersion: referenceRecord.document_version,
      algorithm: 'SHA-256',
      computedHash,
      storedHash,
      verifiedAt: new Date().toISOString(),
      disclaimer: DISCLAIMER,
    },
  };
}

module.exports = {
  computeSha256,
  recordContractHash,
  verifyContractFile,
  DISCLAIMER,
};
