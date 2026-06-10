const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/traineeFeedbackController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/', verifyToken, feedbackController.getFeedback);
router.post('/', verifyToken, feedbackController.updateFeedback);

module.exports = router;
