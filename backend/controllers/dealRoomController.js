/**
 * DEALFORGE Digital Deal Room Controller
 * Handles shared collaboration workspace, real file storage,
 * comments, audit trails, and strict role-based room access.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { store, saveDevStore } = require('../../database/db');
const { computeSha256 } = require('../../security/hash/hashService');

async function createDealRoom(req, res) {
  try {
    const { proposalId, roomName } = req.body;

    if (!proposalId) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Proposal ID is required.' },
      });
    }

    const proposal = store.proposals.find(p => p.id === proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Target proposal not found.' },
      });
    }

    // Check if room already exists
    const existing = store.deal_rooms.find(d => d.proposal_id === proposalId);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'CONFLICT', message: 'A Deal Room already exists for this proposal.', dealRoomId: existing.id },
      });
    }

    const agency = store.agency_profiles.find(a => a.id === proposal.agency_id);
    const roomId = crypto.randomUUID();
    const now = new Date().toISOString();

    const dealRoom = {
      id: roomId,
      proposal_id: proposal.id,
      agency_id: proposal.agency_id,
      client_id: proposal.client_id,
      room_name: (roomName || `${proposal.project_title} - Deal Room`).trim(),
      status: 'active',
      created_at: now,
      updated_at: now,
    };

    store.deal_rooms.push(dealRoom);

    // Add members: agency owner and client
    store.room_members.push(
      {
        id: crypto.randomUUID(),
        room_id: roomId,
        user_id: agency ? agency.user_id : req.user.id,
        access_role: 'owner',
        joined_at: now,
      },
      {
        id: crypto.randomUUID(),
        room_id: roomId,
        user_id: proposal.client_id,
        access_role: 'client',
        joined_at: now,
      }
    );

    // Activity log
    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: roomId,
      activity_type: 'DEAL_ROOM_CREATED',
      description: `Initialized Digital Deal Room: "${dealRoom.room_name}".`,
      metadata: { proposalId: proposal.id },
      created_at: now,
    });

    saveDevStore();

    return res.status(201).json({
      success: true,
      message: 'Deal Room created successfully.',
      data: { dealRoom },
    });
  } catch (err) {
    console.error('[Create Deal Room Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create Deal Room.' },
    });
  }
}

async function listDealRooms(req, res) {
  try {
    const userId = req.user.id;

    // Filter rooms where user is a participant or member
    const userMemberships = store.room_members.filter(m => m.user_id === userId);
    const memberRoomIds = new Set(userMemberships.map(m => m.room_id));

    // Also include rooms where agency user owns the agency profile or is the client
    const agencyProfile = store.agency_profiles.find(p => p.user_id === userId);
    const rooms = store.deal_rooms.filter(r => {
      if (memberRoomIds.has(r.id)) return true;
      if (r.client_id === userId) return true;
      if (agencyProfile && r.agency_id === agencyProfile.id) return true;
      return false;
    });

    const enriched = rooms.map(r => {
      const proposal = store.proposals.find(p => p.id === r.proposal_id);
      const client = store.users.find(u => u.id === r.client_id);
      const agency = store.agency_profiles.find(a => a.id === r.agency_id);
      const docCount = store.documents.filter(d => d.room_id === r.id).length;
      const commentCount = store.comments.filter(c => c.room_id === r.id).length;

      return {
        ...r,
        projectTitle: proposal ? proposal.project_title : 'Project Workspace',
        clientName: client ? client.name : 'Client',
        agencyName: agency ? agency.company_name : 'Agency',
        documentCount: docCount,
        commentCount,
      };
    });

    return res.status(200).json({
      success: true,
      data: { dealRooms: enriched },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve Deal Rooms.' },
    });
  }
}

async function getDealRoomById(req, res) {
  try {
    const { id } = req.params;
    const dealRoom = store.deal_rooms.find(r => r.id === id);

    if (!dealRoom) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Deal Room not found.' },
      });
    }

    const userId = req.user.id;
    const agencyProfile = store.agency_profiles.find(p => p.user_id === userId);
    const isMember = store.room_members.some(m => m.room_id === id && m.user_id === userId);
    const isDirectClient = dealRoom.client_id === userId;
    const isDirectAgency = agencyProfile && dealRoom.agency_id === agencyProfile.id;

    if (!isMember && !isDirectClient && !isDirectAgency) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You are not an authorized participant in this Deal Room.' },
      });
    }

    const proposal = store.proposals.find(p => p.id === dealRoom.proposal_id);
    const client = store.users.find(u => u.id === dealRoom.client_id);
    const agency = store.agency_profiles.find(a => a.id === dealRoom.agency_id);

    const documents = store.documents.filter(d => d.room_id === id).map(d => {
      const uploader = store.users.find(u => u.id === d.uploaded_by);
      const latestHash = store.contract_hashes.find(h => h.document_id === d.id);
      return {
        ...d,
        uploaderName: uploader ? uploader.name : 'Participant',
        sha256Hash: latestHash ? latestHash.sha256_hash : null,
      };
    });

    const comments = store.comments.filter(c => c.room_id === id).map(c => {
      const author = store.users.find(u => u.id === c.user_id);
      return {
        ...c,
        authorName: author ? author.name : 'Participant',
        authorRole: author ? author.role : 'member',
      };
    });

    const activities = store.activity_logs
      .filter(a => a.room_id === id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const members = store.room_members.filter(m => m.room_id === id).map(m => {
      const u = store.users.find(user => user.id === m.user_id);
      return {
        ...m,
        name: u ? u.name : 'User',
        email: u ? u.email : '',
        role: u ? u.role : '',
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        dealRoom: {
          ...dealRoom,
          projectTitle: proposal ? proposal.project_title : 'Project Workspace',
          clientName: client ? client.name : 'Client',
          clientEmail: client ? client.email : '',
          agencyName: agency ? agency.company_name : 'Agency',
          proposal,
        },
        documents,
        comments,
        activities,
        members,
      },
    });
  } catch (err) {
    console.error('[Get Deal Room Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve Deal Room.' },
    });
  }
}

async function uploadDocument(req, res) {
  try {
    const { id } = req.params;
    const dealRoom = store.deal_rooms.find(r => r.id === id);

    if (!dealRoom) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Deal Room not found.' },
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'No file uploaded.' },
      });
    }

    const { documentType } = req.body;
    const validTypes = ['proposal', 'contract', 'nda', 'sow', 'amendment', 'supporting', 'other'];
    const finalDocType = validTypes.includes(documentType) ? documentType : 'supporting';

    const docId = crypto.randomUUID();
    const now = new Date().toISOString();

    // Calculate actual SHA-256 hash of uploaded file
    const fileHash = computeSha256(req.file.path);

    const newDoc = {
      id: docId,
      room_id: id,
      uploaded_by: req.user.id,
      file_name: req.file.originalname,
      storage_path: req.file.path,
      document_type: finalDocType,
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      created_at: now,
    };

    store.documents.push(newDoc);

    // Record SHA-256 seal in contract_hashes
    store.contract_hashes.push({
      id: crypto.randomUUID(),
      document_id: docId,
      created_by: req.user.id,
      sha256_hash: fileHash,
      document_version: 1,
      created_at: now,
    });

    // Record Activity
    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: id,
      activity_type: 'DOCUMENT_UPLOADED',
      description: `Uploaded "${newDoc.file_name}" (${finalDocType.toUpperCase()}) sealed with SHA-256.`,
      metadata: {
        documentId: docId,
        fileName: newDoc.file_name,
        sha256Hash: fileHash,
      },
      created_at: now,
    });

    saveDevStore();

    return res.status(201).json({
      success: true,
      message: 'Document uploaded and cryptographic integrity digest registered.',
      data: {
        document: {
          ...newDoc,
          sha256Hash: fileHash,
          uploaderName: req.user.name,
        },
      },
    });
  } catch (err) {
    console.error('[Upload Doc Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to upload document: ' + err.message },
    });
  }
}

async function downloadDocument(req, res) {
  try {
    const { id, docId } = req.params;
    const document = store.documents.find(d => d.id === docId && d.room_id === id);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Document not found in this Deal Room.' },
      });
    }

    if (!fs.existsSync(document.storage_path)) {
      return res.status(404).json({
        success: false,
        error: { code: 'FILE_MISSING', message: 'The document file is no longer present on storage.' },
      });
    }

    // Download actual file
    return res.download(document.storage_path, document.file_name);
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to download document.' },
    });
  }
}

async function addComment(req, res) {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Comment message is required.' },
      });
    }

    const dealRoom = store.deal_rooms.find(r => r.id === id);
    if (!dealRoom) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Deal Room not found.' },
      });
    }

    const commentId = crypto.randomUUID();
    const now = new Date().toISOString();

    const comment = {
      id: commentId,
      room_id: id,
      user_id: req.user.id,
      message: message.trim(),
      created_at: now,
    };

    store.comments.push(comment);

    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: id,
      activity_type: 'COMMENT_POSTED',
      description: `${req.user.name} added a message to the project discussion.`,
      metadata: { commentId },
      created_at: now,
    });

    saveDevStore();

    return res.status(201).json({
      success: true,
      message: 'Comment posted.',
      data: {
        comment: {
          ...comment,
          authorName: req.user.name,
          authorRole: req.user.role,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to post comment.' },
    });
  }
}

async function getActivity(req, res) {
  try {
    const { id } = req.params;
    const activities = store.activity_logs
      .filter(a => a.room_id === id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return res.status(200).json({
      success: true,
      data: { activities },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve activity log.' },
    });
  }
}

module.exports = {
  createDealRoom,
  listDealRooms,
  getDealRoomById,
  uploadDocument,
  downloadDocument,
  addComment,
  getActivity,
};
