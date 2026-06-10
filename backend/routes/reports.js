const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/audit', verifyToken, reportController.getAuditTrail);
router.get('/stats', verifyToken, reportController.getStats);
router.get('/department', verifyToken, reportController.getDepartmentReport);
router.get('/backup', verifyToken, reportController.getBackupData);

module.exports = router;
