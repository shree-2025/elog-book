const express = require('express');
const router = express.Router();
const unifiedLogController = require('../controllers/unifiedLogController');
const authMiddleware = require('../middleware/Auth/authMiddleware');

router.use(authMiddleware.verifyToken);

router.get('/', unifiedLogController.getLogs);
router.put('/bulk-status', unifiedLogController.bulkUpdateLogStatus);
router.put('/:id/status', unifiedLogController.updateLogStatus);

module.exports = router;
