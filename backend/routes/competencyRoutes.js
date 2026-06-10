const express = require('express');
const router = express.Router();
const competencyController = require('../controllers/competencyController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

// Get all competencies (optionally filtered by department)
router.get('/', verifyToken, competencyController.getCompetencies);

// Create competency (Higher roles only)
router.post('/', verifyToken, competencyController.createCompetency);

// Update competency (Higher roles only)
router.patch('/:id', verifyToken, competencyController.updateCompetency);

// Delete competency (Higher roles only)
router.delete('/:id', verifyToken, competencyController.deleteCompetency);

module.exports = router;
