const express = require('express');
const router = express.Router();
const thesisController = require('../controllers/thesisController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

// Topic (main thesis topic)
router.get('/topic', verifyToken, thesisController.getMyThesisTopic);
router.post('/topic', verifyToken, thesisController.createOrUpdateMyThesisTopic);

// Topic approval (faculty / HOD / admin)
router.get('/topics/pending', verifyToken, thesisController.getPendingThesisTopics);
router.get('/topics', verifyToken, thesisController.getThesisTopics);
router.patch('/topic/:id/approve', verifyToken, thesisController.approveThesisTopic);
router.patch('/topic/:id/reject', verifyToken, thesisController.rejectThesisTopic);

// Entries (discussion entries after approval)
router.get('/entries', verifyToken, thesisController.getMyThesisEntries);
router.post('/entries', verifyToken, thesisController.createMyThesisEntry);
router.put('/entries/:id', verifyToken, thesisController.updateMyThesisEntry);
router.delete('/entries/:id', verifyToken, thesisController.deleteMyThesisEntry);

// Entries review (faculty / HOD / admin)
router.get('/entries/review', verifyToken, thesisController.getThesisEntries);
router.patch('/entry/:id/approve', verifyToken, thesisController.approveThesisEntry);
router.patch('/entry/:id/reject', verifyToken, thesisController.rejectThesisEntry);

module.exports = router;
