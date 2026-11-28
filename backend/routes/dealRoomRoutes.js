const express = require('express');
const router = express.Router();
const dealRoomController = require('../controllers/dealRoomController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { upload } = require('../middleware/upload');

router.post('/', authenticateToken, requireRole('agency'), dealRoomController.createDealRoom);
router.get('/', authenticateToken, dealRoomController.listDealRooms);
router.get('/:id', authenticateToken, dealRoomController.getDealRoomById);
router.post('/:id/documents', authenticateToken, upload.single('file'), dealRoomController.uploadDocument);
router.get('/:id/documents/:docId/download', authenticateToken, dealRoomController.downloadDocument);
router.post('/:id/comments', authenticateToken, dealRoomController.addComment);
router.get('/:id/activity', authenticateToken, dealRoomController.getActivity);

module.exports = router;
