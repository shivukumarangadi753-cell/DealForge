const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const { authenticateToken } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', authenticateToken, contractController.listSealedContracts);
router.post('/:id/hash', authenticateToken, contractController.sealHash);
router.post('/:id/verify', authenticateToken, upload.single('file'), contractController.verifyContract);

module.exports = router;
