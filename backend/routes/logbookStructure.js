const express = require('express');
const router = express.Router();
const structureController = require('../controllers/logbookStructureController');
const { verifyToken, isAdmin } = require('../middleware/Auth/authMiddleware');

const isHODorAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'HOD' || req.user.role === 'ADMIN')) {
        next();
    } else {
        res.status(403).json({ message: 'Access denied: HOD or Admin only' });
    }
};

// Public/Student routes
router.get('/', verifyToken, structureController.getStructure);

// Management routes (HOD/Admin)
router.post('/sections', verifyToken, isHODorAdmin, structureController.createSection);
router.delete('/sections/:id', verifyToken, isHODorAdmin, structureController.deleteSection);

router.post('/activities', verifyToken, isHODorAdmin, structureController.createActivity);
router.delete('/activities/:id', verifyToken, isHODorAdmin, structureController.deleteActivity);

module.exports = router;
