const express = require('express');
const router = express.Router();
const capabilityController = require('../controllers/capabilityController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.get('/me', authenticateToken, requireRole('agency'), capabilityController.getMyPassport);
router.put('/me', authenticateToken, requireRole('agency'), capabilityController.updateMyPassport);
router.get('/:id', authenticateToken, capabilityController.getPassportById);

module.exports = router;
