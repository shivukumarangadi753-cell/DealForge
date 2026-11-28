const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const { authenticateToken } = require('../middleware/auth');

router.get('/plans', subscriptionController.getPlans);
router.get('/current', authenticateToken, subscriptionController.getCurrentSubscription);
router.post('/upgrade', authenticateToken, subscriptionController.upgradePlan);

module.exports = router;
