const express = require('express');
const router = express.Router();
const clientPortalController = require('../controllers/clientPortalController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.get('/dashboard', authenticateToken, requireRole('client'), clientPortalController.getDashboard);
router.get('/proposals', authenticateToken, requireRole('client'), clientPortalController.getProposals);
router.get('/deal-rooms', authenticateToken, requireRole('client'), clientPortalController.getDealRooms);
router.get('/pending-actions', authenticateToken, requireRole('client'), clientPortalController.getPendingActions);

module.exports = router;
