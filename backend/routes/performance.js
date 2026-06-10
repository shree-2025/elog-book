const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/Auth/authMiddleware');
const studentPerformanceController = require('../controllers/studentPerformanceController');

// All performance routes require authentication and specific roles (handled in controller)
router.use(verifyToken);

// Attendance routes
router.post('/attendance', studentPerformanceController.addAttendance);
router.put('/attendance/:id', studentPerformanceController.updateAttendance);
router.get('/attendance/:studentId', studentPerformanceController.getAttendance);

// Marks routes
router.post('/marks', studentPerformanceController.addMarks);
router.put('/marks/:id', studentPerformanceController.updateMarks);
router.get('/marks/:studentId', studentPerformanceController.getMarks);

module.exports = router;
