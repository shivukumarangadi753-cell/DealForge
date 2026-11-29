/**
 * DEALFORGE Proposal Controller
 * Manages Proposal creation, versioning, client delivery, approval with OTP,
 * and AI Completeness analysis.
 */

const crypto = require('crypto');
const { store, saveDevStore } = require('../../database/db');
const { analyzeProposal } = require('../../ai/completeness_checker/completenessService');
const { generateDiscoveryQuestions } = require('../../ai/question_generator/proposalQuestionService');

async function createProposal(req, res) {
  try {
    const agencyProfile = store.agency_profiles.find(p => p.user_id === req.user.id);
    if (!agencyProfile) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You must have an agency profile to author proposals.' },
      });
    }

    const {
      clientId,
      projectTitle,
      description,
      scope,
      deliverables,
      price,
      timeline,
      paymentMilestones,
      terms,
    } = req.body;

    if (!clientId || !projectTitle || !price) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Client, Project Title, and Price are required.' },
      });
    }

    const clientUser = store.users.find(u => u.id === clientId && u.role === 'client');
    if (!clientUser) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Specified client was not found in the platform.' },
      });
    }

    const numericPrice = Number(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Price must be a non-negative number.' },
      });
    }

    const proposalId = crypto.randomUUID();
    const now = new Date().toISOString();

    const newProposal = {
      id: proposalId,
      agency_id: agencyProfile.id,
      client_id: clientId,
      project_title: projectTitle.trim(),
      description: (description || '').trim(),
      scope: (scope || '').trim(),
      deliverables: Array.isArray(deliverables) ? deliverables : [],
      price: numericPrice,
      timeline: (timeline || '').trim(),
      payment_milestones: Array.isArray(paymentMilestones) ? paymentMilestones : [],
      terms: (terms || '').trim(),
      status: 'draft',
      version: 1,
      created_at: now,
      updated_at: now,
    };

    store.proposals.push(newProposal);

    // Activity log
    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: null,
      activity_type: 'PROPOSAL_CREATED',
      description: `Created draft proposal "${newProposal.project_title}" for ${clientUser.name}.`,
      metadata: { proposalId, clientName: clientUser.name },
      created_at: now,
    });

    saveDevStore();

    return res.status(201).json({
      success: true,
      message: 'Proposal created successfully.',
      data: {
        proposal: {
          ...newProposal,
          clientName: clientUser.name,
          clientEmail: clientUser.email,
          agencyName: agencyProfile.company_name,
        },
      },
    });
  } catch (err) {
    console.error('[Create Proposal Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create proposal.' },
    });
  }
}

async function listProposals(req, res) {
  try {
    let proposals = [];

    if (req.user.role === 'agency') {
      const agencyProfile = store.agency_profiles.find(p => p.user_id === req.user.id);
      if (agencyProfile) {
        proposals = store.proposals.filter(p => p.agency_id === agencyProfile.id);
      }
    } else {
      proposals = store.proposals.filter(p => p.client_id === req.user.id);
    }

    const { status } = req.query;
    if (status) {
      proposals = proposals.filter(p => p.status === status);
    }

    // Attach enriched client and agency names
    const enriched = proposals.map(p => {
      const client = store.users.find(u => u.id === p.client_id);
      const agency = store.agency_profiles.find(a => a.id === p.agency_id);
      const dealRoom = store.deal_rooms.find(d => d.proposal_id === p.id);
      return {
        ...p,
        clientName: client ? client.name : 'Unknown Client',
        clientEmail: client ? client.email : '',
        agencyName: agency ? agency.company_name : 'Unknown Agency',
        dealRoomId: dealRoom ? dealRoom.id : null,
      };
    });

    return res.status(200).json({
      success: true,
      data: { proposals: enriched },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve proposals.' },
    });
  }
}

async function getProposalById(req, res) {
  try {
    const { id } = req.params;
    const proposal = store.proposals.find(p => p.id === id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
      });
    }

    const client = store.users.find(u => u.id === proposal.client_id);
    const agency = store.agency_profiles.find(a => a.id === proposal.agency_id);
    const dealRoom = store.deal_rooms.find(d => d.proposal_id === proposal.id);

    // Access check: must be author agency or target client
    const isAgencyAuthor = agency && agency.user_id === req.user.id;
    const isClientRecipient = proposal.client_id === req.user.id;

    if (!isAgencyAuthor && !isClientRecipient) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have access to view this proposal.' },
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        proposal: {
          ...proposal,
          clientName: client ? client.name : 'Client',
          clientEmail: client ? client.email : '',
          agencyName: agency ? agency.company_name : 'Agency',
          agencyWebsite: agency ? agency.website : '',
          dealRoomId: dealRoom ? dealRoom.id : null,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve proposal.' },
    });
  }
}

async function updateProposal(req, res) {
  try {
    const { id } = req.params;
    const proposal = store.proposals.find(p => p.id === id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
      });
    }

    const agency = store.agency_profiles.find(a => a.id === proposal.agency_id);
    if (!agency || agency.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only the author agency can edit this proposal.' },
      });
    }

    if (['accepted', 'rejected'].includes(proposal.status)) {
      return res.status(409).json({
        success: false,
        error: { code: 'INVALID_STATE', message: `Cannot modify a proposal that has been ${proposal.status}.` },
      });
    }

    const { projectTitle, description, scope, deliverables, price, timeline, paymentMilestones, terms } = req.body;

    if (projectTitle) proposal.project_title = projectTitle.trim();
    if (description !== undefined) proposal.description = description.trim();
    if (scope !== undefined) proposal.scope = scope.trim();
    if (Array.isArray(deliverables)) proposal.deliverables = deliverables;
    if (price !== undefined) {
      const pNum = Number(price);
      if (!isNaN(pNum) && pNum >= 0) proposal.price = pNum;
    }
    if (timeline !== undefined) proposal.timeline = timeline.trim();
    if (Array.isArray(paymentMilestones)) proposal.payment_milestones = paymentMilestones;
    if (terms !== undefined) proposal.terms = terms.trim();

    proposal.version += 1;
    proposal.updated_at = new Date().toISOString();

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: `Proposal updated to version ${proposal.version}.`,
      data: { proposal },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update proposal.' },
    });
  }
}

async function sendProposal(req, res) {
  try {
    const { id } = req.params;
    const proposal = store.proposals.find(p => p.id === id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
      });
    }

    const agency = store.agency_profiles.find(a => a.id === proposal.agency_id);
    if (!agency || agency.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only author agency can send this proposal.' },
      });
    }

    proposal.status = 'sent';
    proposal.updated_at = new Date().toISOString();

    const client = store.users.find(u => u.id === proposal.client_id);

    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: null,
      activity_type: 'PROPOSAL_SENT',
      description: `Dispatched proposal "${proposal.project_title}" v${proposal.version} to ${client ? client.name : 'client'}.`,
      metadata: { proposalId: proposal.id, version: proposal.version },
      created_at: new Date().toISOString(),
    });

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: 'Proposal successfully dispatched to client.',
      data: { proposal },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to send proposal.' },
    });
  }
}

async function recordDecision(req, res) {
  try {
    const { id } = req.params;
    const { decision, otpChallengeId, comment } = req.body;

    const proposal = store.proposals.find(p => p.id === id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
      });
    }

    if (proposal.client_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only the designated client can record an approval or revision.' },
      });
    }

    if (!['accepted', 'rejected', 'changes_requested'].includes(decision)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Decision must be accepted, rejected, or changes_requested.' },
      });
    }

    // If accepted, verify OTP challenge if passed
    if (decision === 'accepted' && otpChallengeId) {
      const challenge = store.otp_challenges.find(ch => ch.id === otpChallengeId);
      if (challenge && challenge.verification_status !== 'verified') {
        return res.status(403).json({
          success: false,
          error: { code: 'OTP_REQUIRED', message: 'OTP verification must be completed prior to accepting agreement.' },
        });
      }
    }

    proposal.status = decision;
    proposal.updated_at = new Date().toISOString();

    // If accepted, automatically initialize Deal Room if not already open!
    let dealRoom = store.deal_rooms.find(d => d.proposal_id === proposal.id);
    if (decision === 'accepted' && !dealRoom) {
      const agency = store.agency_profiles.find(a => a.id === proposal.agency_id);
      const roomId = crypto.randomUUID();
      dealRoom = {
        id: roomId,
        proposal_id: proposal.id,
        agency_id: proposal.agency_id,
        client_id: proposal.client_id,
        room_name: `${proposal.project_title} - Deal Room`,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      store.deal_rooms.push(dealRoom);

      // Add room members
      store.room_members.push(
        {
          id: crypto.randomUUID(),
          room_id: roomId,
          user_id: agency ? agency.user_id : req.user.id,
          access_role: 'owner',
          joined_at: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          room_id: roomId,
          user_id: req.user.id,
          access_role: 'client',
          joined_at: new Date().toISOString(),
        }
      );

      // Add initial comment
      store.comments.push({
        id: crypto.randomUUID(),
        room_id: roomId,
        user_id: req.user.id,
        message: comment || `Proposal accepted and verified! Deal Room workspace initialized for ${proposal.project_title}.`,
        created_at: new Date().toISOString(),
      });
    }

    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: dealRoom ? dealRoom.id : null,
      activity_type: `PROPOSAL_${decision.toUpperCase()}`,
      description: `Client ${decision} proposal "${proposal.project_title}". ${comment || ''}`.trim(),
      metadata: { proposalId: proposal.id, decision },
      created_at: new Date().toISOString(),
    });

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: `Proposal has been ${decision}.`,
      data: {
        proposal,
        dealRoomId: dealRoom ? dealRoom.id : null,
      },
    });
  } catch (err) {
    console.error('[Record Decision Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to record proposal decision.' },
    });
  }
}

async function checkCompleteness(req, res) {
  try {
    const { id } = req.params;
    let proposalData = null;

    if (id && id !== 'ad-hoc') {
      proposalData = store.proposals.find(p => p.id === id);
      if (!proposalData) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
        });
      }
    } else {
      // Direct analysis from payload
      proposalData = req.body;
    }

    const analysis = await analyzeProposal(proposalData);

    return res.status(200).json({
      success: true,
      message: 'Completeness analysis completed.',
      data: {
        proposalId: id !== 'ad-hoc' ? id : null,
        ...analysis,
      },
    });
  } catch (err) {
    console.error('[Completeness Check Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to execute proposal completeness analysis.' },
    });
  }
}

async function generateProposalQuestions(req, res) {
  try {
    const { id } = req.params;
    let description = req.body.description;
    let projectTitle = req.body.projectTitle;

    if (id && id !== 'ad-hoc') {
      const proposal = store.proposals.find(p => p.id === id);
      if (proposal) {
        description = `${proposal.description || ''}\n${proposal.scope || ''}`;
        projectTitle = proposal.project_title;
      }
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Description is required to generate questions.' },
      });
    }

    const result = await generateDiscoveryQuestions(description, projectTitle);
    return res.status(200).json({
      success: true,
      message: 'Discovery probing questions generated successfully.',
      data: result,
    });
  } catch (err) {
    console.error('[Generate Questions Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'AI_ERROR', message: err.message },
    });
  }
}

async function applySuggestion(req, res) {
  try {
    const { id } = req.params;
    const { fieldToUpdate, suggestedValue, mode = 'append' } = req.body;

    const proposal = store.proposals.find(p => p.id === id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
      });
    }

    if (!fieldToUpdate || suggestedValue === undefined) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'fieldToUpdate and suggestedValue are required.' },
      });
    }

    if (fieldToUpdate === 'terms') {
      if (mode === 'replace' || !proposal.terms) {
        proposal.terms = suggestedValue;
      } else {
        proposal.terms = `${proposal.terms}\n\n${suggestedValue}`.trim();
      }
    } else if (fieldToUpdate === 'scope') {
      if (mode === 'replace' || !proposal.scope) {
        proposal.scope = suggestedValue;
      } else {
        proposal.scope = `${proposal.scope}\n\n${suggestedValue}`.trim();
      }
    } else if (fieldToUpdate === 'description') {
      if (mode === 'replace' || !proposal.description) {
        proposal.description = suggestedValue;
      } else {
        proposal.description = `${proposal.description}\n\n${suggestedValue}`.trim();
      }
    } else if (fieldToUpdate === 'timeline') {
      proposal.timeline = suggestedValue;
    } else if (fieldToUpdate === 'price') {
      proposal.price = Number(suggestedValue);
    } else if (fieldToUpdate === 'deliverables') {
      let parsed = suggestedValue;
      if (typeof suggestedValue === 'string') {
        try { parsed = JSON.parse(suggestedValue); } catch (e) { parsed = suggestedValue; }
      }
      proposal.deliverables = parsed;
    } else if (fieldToUpdate === 'payment_milestones') {
      let parsed = suggestedValue;
      if (typeof suggestedValue === 'string') {
        try { parsed = JSON.parse(suggestedValue); } catch (e) { parsed = suggestedValue; }
      }
      proposal.payment_milestones = parsed;
    }

    proposal.updated_at = new Date().toISOString();
    saveDevStore();

    // Re-run analysis immediately
    const updatedAnalysis = await analyzeProposal(proposal);

    return res.status(200).json({
      success: true,
      message: 'Suggestion applied successfully and proposal re-analyzed.',
      data: {
        proposal,
        analysis: updatedAnalysis,
      },
    });
  } catch (err) {
    console.error('[Apply Suggestion Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to apply suggestion to proposal.' },
    });
  }
}

module.exports = {
  createProposal,
  listProposals,
  getProposalById,
  updateProposal,
  sendProposal,
  recordDecision,
  checkCompleteness,
  generateProposalQuestions,
  applySuggestion,
};
