/**
 * DEALFORGE Simplified Client Portal Controller
 * Purpose-built non-technical dashboard and workflow for clients.
 */

const { store } = require('../../database/db');

async function getDashboard(req, res) {
  try {
    const clientId = req.user.id;

    const proposals = store.proposals.filter(p => p.client_id === clientId);
    const pendingProposals = proposals.filter(p => ['sent', 'under_review'].includes(p.status));
    const activeProjects = proposals.filter(p => p.status === 'accepted');

    const dealRooms = store.deal_rooms.filter(d => d.client_id === clientId || store.room_members.some(m => m.room_id === d.id && m.user_id === clientId));
    const changeRequests = store.change_requests.filter(cr => cr.client_id === clientId);

    // Recent activity updates
    const roomIds = new Set(dealRooms.map(r => r.id));
    const recentUpdates = store.activity_logs
      .filter(a => (a.room_id && roomIds.has(a.room_id)) || a.user_id === clientId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 8);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProposals: proposals.length,
          pendingApprovalsCount: pendingProposals.length,
          activeProjectsCount: activeProjects.length,
          activeDealRoomsCount: dealRooms.length,
          openChangeRequestsCount: changeRequests.filter(cr => cr.status !== 'approved' && cr.status !== 'rejected').length,
        },
        pendingProposals: pendingProposals.map(p => {
          const agency = store.agency_profiles.find(a => a.id === p.agency_id);
          return {
            ...p,
            agencyName: agency ? agency.company_name : 'Agency',
          };
        }),
        activeProjects: activeProjects.map(p => {
          const agency = store.agency_profiles.find(a => a.id === p.agency_id);
          const room = store.deal_rooms.find(d => d.proposal_id === p.id);
          return {
            ...p,
            agencyName: agency ? agency.company_name : 'Agency',
            dealRoomId: room ? room.id : null,
          };
        }),
        recentUpdates,
      },
    });
  } catch (err) {
    console.error('[Client Portal Dashboard Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve Client Portal dashboard.' },
    });
  }
}

async function getProposals(req, res) {
  try {
    const clientId = req.user.id;
    const proposals = store.proposals
      .filter(p => p.client_id === clientId)
      .map(p => {
        const agency = store.agency_profiles.find(a => a.id === p.agency_id);
        const room = store.deal_rooms.find(d => d.proposal_id === p.id);
        return {
          ...p,
          agencyName: agency ? agency.company_name : 'Agency',
          agencyWebsite: agency ? agency.website : '',
          dealRoomId: room ? room.id : null,
        };
      });

    return res.status(200).json({
      success: true,
      data: { proposals },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve client proposals.' },
    });
  }
}

async function getDealRooms(req, res) {
  try {
    const clientId = req.user.id;
    const rooms = store.deal_rooms
      .filter(d => d.client_id === clientId || store.room_members.some(m => m.room_id === d.id && m.user_id === clientId))
      .map(r => {
        const proposal = store.proposals.find(p => p.id === r.proposal_id);
        const agency = store.agency_profiles.find(a => a.id === r.agency_id);
        const docCount = store.documents.filter(d => d.room_id === r.id).length;
        return {
          ...r,
          projectTitle: proposal ? proposal.project_title : 'Project Workspace',
          agencyName: agency ? agency.company_name : 'Agency',
          documentCount: docCount,
        };
      });

    return res.status(200).json({
      success: true,
      data: { dealRooms: rooms },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve client deal rooms.' },
    });
  }
}

async function getPendingActions(req, res) {
  try {
    const clientId = req.user.id;
    const pendingProposals = store.proposals
      .filter(p => p.client_id === clientId && ['sent', 'under_review'].includes(p.status))
      .map(p => {
        const agency = store.agency_profiles.find(a => a.id === p.agency_id);
        return {
          id: p.id,
          type: 'PROPOSAL_APPROVAL',
          title: `Review Proposal: ${p.project_title}`,
          sender: agency ? agency.company_name : 'Agency',
          amount: p.price,
          status: p.status,
          createdAt: p.created_at,
        };
      });

    const pendingCRs = store.change_requests
      .filter(cr => cr.client_id === clientId && cr.status === 'analyzed' && cr.agency_decision !== 'pending')
      .map(cr => {
        const proposal = store.proposals.find(p => p.id === cr.proposal_id);
        return {
          id: cr.id,
          type: 'CHANGE_REQUEST_DECISION',
          title: `Agency Response: ${cr.new_requirement.slice(0, 50)}...`,
          project: proposal ? proposal.project_title : 'Project',
          agencyDecision: cr.agency_decision,
          createdAt: cr.updated_at,
        };
      });

    return res.status(200).json({
      success: true,
      data: {
        pendingActions: [...pendingProposals, ...pendingCRs],
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve pending actions.' },
    });
  }
}

module.exports = {
  getDashboard,
  getProposals,
  getDealRooms,
  getPendingActions,
};
