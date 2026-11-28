/**
 * DEALFORGE Contract Verification Controller (SHA-256)
 * Sealing contracts with cryptographic hashes and verifying uploaded documents
 * against the trusted reference hash.
 */

const fs = require('fs');
const { store } = require('../../database/db');
const {
  recordContractHash,
  verifyContractFile,
  computeSha256,
  DISCLAIMER,
} = require('../../security/hash/hashService');

async function sealHash(req, res) {
  try {
    const { id } = req.params; // documentId
    const { documentVersion } = req.body;

    const document = store.documents.find(d => d.id === id);
    if (!document) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Document not found.' },
      });
    }

    const version = documentVersion ? parseInt(documentVersion, 10) : 1;
    const result = await recordContractHash(id, req.user.id, document.storage_path, version);

    return res.status(201).json({
      success: true,
      message: 'Contract SHA-256 integrity seal recorded.',
      data: result,
    });
  } catch (err) {
    console.error('[Contract Seal Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to seal contract hash: ' + err.message },
    });
  }
}

async function verifyContract(req, res) {
  try {
    const { id } = req.params; // documentId

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Please upload a contract file to verify.' },
      });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const result = await verifyContractFile(id, fileBuffer);

    // Clean up temporary uploaded file
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('[Contract Verification Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to verify contract integrity.' },
    });
  }
}

async function listSealedContracts(req, res) {
  try {
    const contracts = store.documents
      .filter(d => ['contract', 'sow', 'nda', 'proposal'].includes(d.document_type))
      .map(d => {
        const hashes = store.contract_hashes.filter(h => h.document_id === d.id);
        const room = store.deal_rooms.find(r => r.id === d.room_id);
        const uploader = store.users.find(u => u.id === d.uploaded_by);
        return {
          ...d,
          roomName: room ? room.room_name : 'Workspace',
          uploaderName: uploader ? uploader.name : 'User',
          hashes,
          latestHash: hashes.length > 0 ? hashes[hashes.length - 1].sha256_hash : null,
          hasSeal: hashes.length > 0,
        };
      });

    return res.status(200).json({
      success: true,
      data: { contracts, disclaimer: DISCLAIMER },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list sealed contracts.' },
    });
  }
}

module.exports = {
  sealHash,
  verifyContract,
  listSealedContracts,
};
