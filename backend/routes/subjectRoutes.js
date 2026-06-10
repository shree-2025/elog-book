const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/department/:departmentId', verifyToken, subjectController.getDepartmentSubjects);
router.post('/', verifyToken, subjectController.addSubject);
router.put('/:id', verifyToken, subjectController.updateSubject);
router.delete('/:id', verifyToken, subjectController.deleteSubject);

module.exports = router;
