const express = require('express');
const router = express.Router();
const changeRequestController = require('../controllers/changeRequestController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.post('/', authenticateToken, requireRole('client'), changeRequestController.createChangeRequest);
router.get('/', authenticateToken, changeRequestController.listChangeRequests);
router.get('/:id', authenticateToken, changeRequestController.getChangeRequestById);
router.post('/:id/analyze', authenticateToken, requireRole('agency'), changeRequestController.analyzeChangeRequest);
router.post('/:id/decision', authenticateToken, requireRole('agency'), changeRequestController.recordDecision);

module.exports = router;
