const express = require('express');
const router = express.Router();
const proposalController = require('../controllers/proposalController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.post('/', authenticateToken, requireRole('agency'), proposalController.createProposal);
router.get('/', authenticateToken, proposalController.listProposals);
router.get('/:id', authenticateToken, proposalController.getProposalById);
router.put('/:id', authenticateToken, requireRole('agency'), proposalController.updateProposal);
router.post('/:id/send', authenticateToken, requireRole('agency'), proposalController.sendProposal);
router.post('/:id/decision', authenticateToken, requireRole('client'), proposalController.recordDecision);
router.post('/:id/check-completeness', authenticateToken, proposalController.checkCompleteness);
router.post('/:id/apply-suggestion', authenticateToken, requireRole('agency'), proposalController.applySuggestion);
router.post('/:id/generate-questions', authenticateToken, proposalController.generateProposalQuestions);
router.post('/generate-questions', authenticateToken, proposalController.generateProposalQuestions);

module.exports = router;
