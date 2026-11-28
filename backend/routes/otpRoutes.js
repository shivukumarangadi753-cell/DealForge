const express = require('express');
const router = express.Router();
const otpController = require('../controllers/otpController');
const { authenticateToken } = require('../middleware/auth');

router.post('/generate', authenticateToken, otpController.generate);
router.post('/verify', authenticateToken, otpController.verify);
router.post('/resend', authenticateToken, otpController.resend);

module.exports = router;
