/**
 * DEALFORGE Change Request Controller (AI Scope Creep Analyzer)
 * Compares client post-approval requirements against baseline scope.
 * Classifies into already_included, additional_scope, needs_clarification.
 */

const crypto = require('crypto');
const { store, saveDevStore } = require('../../database/db');
const { detectChangeRequest } = require('../../ai/change_detector/changeDetectorService');

async function createChangeRequest(req, res) {
  try {
    const { proposalId, newRequirement } = req.body;

    if (!proposalId || !newRequirement || !newRequirement.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'proposalId and newRequirement are required.' },
      });
    }

    const proposal = store.proposals.find(p => p.id === proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Target proposal not found.' },
      });
    }

    const crId = crypto.randomUUID();
    const now = new Date().toISOString();

    // Run AI change detector on submission
    let aiResult = null;
    try {
      aiResult = await detectChangeRequest(proposal.scope, proposal.deliverables, newRequirement);
    } catch (e) {
      console.warn('[Change Request Auto-Analysis Warning]', e.message);
    }

    const changeRequest = {
      id: crId,
      proposal_id: proposalId,
      client_id: req.user.id,
      new_requirement: newRequirement.trim(),
      ai_classification: aiResult ? aiResult.classification : 'needs_clarification',
      explanation: aiResult ? aiResult.explanation : 'Pending detailed agency scope review.',
      estimated_cost_impact: aiResult ? aiResult.estimatedCostImpact : null,
      estimated_timeline_impact: aiResult ? aiResult.estimatedTimelineImpact : null,
      agency_decision: 'pending',
      status: aiResult ? 'analyzed' : 'submitted',
      metadata: aiResult ? {
        classificationLabel: aiResult.classificationLabel,
        confidenceLevel: aiResult.confidenceLevel,
        newRequirementsDetected: aiResult.newRequirementsDetected,
        matchingOriginalScopeItems: aiResult.matchingOriginalScopeItems,
        clarificationQuestions: aiResult.clarificationQuestions,
        suggestedAgencyAction: aiResult.suggestedAgencyAction,
      } : {},
      created_at: now,
      updated_at: now,
    };

    store.change_requests.push(changeRequest);

    // Activity log
    const dealRoom = store.deal_rooms.find(d => d.proposal_id === proposalId);
    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: dealRoom ? dealRoom.id : null,
      activity_type: 'CHANGE_REQUEST_SUBMITTED',
      description: `Client submitted new requirement: "${newRequirement.slice(0, 80)}..."`,
      metadata: { changeRequestId: crId, proposalId },
      created_at: now,
    });

    saveDevStore();

    return res.status(201).json({
      success: true,
      message: 'Change request submitted and analyzed by AI.',
      data: { changeRequest },
    });
  } catch (err) {
    console.error('[Create Change Request Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to submit change request.' },
    });
  }
}

async function listChangeRequests(req, res) {
  try {
    const { proposalId } = req.query;
    let list = [...store.change_requests];

    if (proposalId) {
      list = list.filter(cr => cr.proposal_id === proposalId);
    }

    if (req.user.role === 'client') {
      list = list.filter(cr => cr.client_id === req.user.id);
    } else if (req.user.role === 'agency') {
      const agencyProfile = store.agency_profiles.find(p => p.user_id === req.user.id);
      if (agencyProfile) {
        const agencyProposalIds = new Set(
          store.proposals.filter(p => p.agency_id === agencyProfile.id).map(p => p.id)
        );
        list = list.filter(cr => agencyProposalIds.has(cr.proposal_id));
      }
    }

    // Enrich with proposal title and client name
    const enriched = list.map(cr => {
      const proposal = store.proposals.find(p => p.id === cr.proposal_id);
      const client = store.users.find(u => u.id === cr.client_id);
      return {
        ...cr,
        projectTitle: proposal ? proposal.project_title : 'Project',
        clientName: client ? client.name : 'Client',
      };
    });

    return res.status(200).json({
      success: true,
      data: { changeRequests: enriched },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve change requests.' },
    });
  }
}

async function getChangeRequestById(req, res) {
  try {
    const { id } = req.params;
    const cr = store.change_requests.find(c => c.id === id);

    if (!cr) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Change request not found.' },
      });
    }

    const proposal = store.proposals.find(p => p.id === cr.proposal_id);
    const client = store.users.find(u => u.id === cr.client_id);

    return res.status(200).json({
      success: true,
      data: {
        changeRequest: {
          ...cr,
          projectTitle: proposal ? proposal.project_title : 'Project',
          originalScope: proposal ? proposal.scope : '',
          originalDeliverables: proposal ? proposal.deliverables : [],
          clientName: client ? client.name : 'Client',
        },
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve change request.' },
    });
  }
}

async function analyzeChangeRequest(req, res) {
  try {
    const { id } = req.params;
    const cr = store.change_requests.find(c => c.id === id);

    if (!cr) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Change request not found.' },
      });
    }

    const proposal = store.proposals.find(p => p.id === cr.proposal_id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Associated proposal not found.' },
      });
    }

    const analysis = await detectChangeRequest(proposal.scope, proposal.deliverables, cr.new_requirement);

    cr.ai_classification = analysis.classification;
    cr.explanation = analysis.explanation;
    cr.estimated_cost_impact = analysis.estimatedCostImpact;
    cr.estimated_timeline_impact = analysis.estimatedTimelineImpact;
    cr.status = 'analyzed';
    cr.metadata = {
      classificationLabel: analysis.classificationLabel,
      confidenceLevel: analysis.confidenceLevel,
      newRequirementsDetected: analysis.newRequirementsDetected,
      matchingOriginalScopeItems: analysis.matchingOriginalScopeItems,
      clarificationQuestions: analysis.clarificationQuestions,
      suggestedAgencyAction: analysis.suggestedAgencyAction,
    };
    cr.updated_at = new Date().toISOString();

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: 'AI scope creep analysis executed successfully.',
      data: { changeRequest: cr },
    });
  } catch (err) {
    console.error('[Analyze Change Request Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to execute AI analysis.' },
    });
  }
}

async function recordDecision(req, res) {
  try {
    const { id } = req.params;
    const { agencyDecision, status, feedback } = req.body;

    const cr = store.change_requests.find(c => c.id === id);
    if (!cr) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Change request not found.' },
      });
    }

    if (!['approved', 'rejected', 'negotiating'].includes(agencyDecision)) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'agencyDecision must be approved, rejected, or negotiating.' },
      });
    }

    cr.agency_decision = agencyDecision;
    cr.status = status || (agencyDecision === 'approved' ? 'approved' : agencyDecision === 'rejected' ? 'rejected' : 'pending_decision');
    if (feedback) cr.agency_feedback = feedback;
    cr.updated_at = new Date().toISOString();

    const proposal = store.proposals.find(p => p.id === cr.proposal_id);
    const dealRoom = store.deal_rooms.find(d => d.proposal_id === cr.proposal_id);

    store.activity_logs.push({
      id: crypto.randomUUID(),
      user_id: req.user.id,
      room_id: dealRoom ? dealRoom.id : null,
      activity_type: `CHANGE_REQUEST_${agencyDecision.toUpperCase()}`,
      description: `Agency ${agencyDecision} change request for "${proposal ? proposal.project_title : 'project'}".`,
      metadata: { changeRequestId: cr.id, agencyDecision },
      created_at: new Date().toISOString(),
    });

    saveDevStore();

    return res.status(200).json({
      success: true,
      message: `Change request decision recorded: ${agencyDecision}.`,
      data: { changeRequest: cr },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to record agency decision.' },
    });
  }
}

module.exports = {
  createChangeRequest,
  listChangeRequests,
  getChangeRequestById,
  analyzeChangeRequest,
  recordDecision,
};
