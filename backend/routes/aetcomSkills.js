const express = require('express');
const router = express.Router();
const aetcomSkillsController = require('../controllers/aetcomSkillsController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/:logId', verifyToken, aetcomSkillsController.getGrades);
router.get('/student/:studentId', verifyToken, aetcomSkillsController.getStudentGrades);
router.post('/', verifyToken, aetcomSkillsController.saveGrades);

module.exports = router;
