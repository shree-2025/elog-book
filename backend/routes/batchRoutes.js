const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/', verifyToken, batchController.listBatches);
router.post('/', verifyToken, batchController.createBatch);
router.patch('/:id', verifyToken, batchController.updateBatch);
router.delete('/:id', verifyToken, batchController.deleteBatch);

module.exports = router;
