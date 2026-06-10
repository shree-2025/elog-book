const express = require('express');
const router = express.Router();
const alumniController = require('../controllers/alumniController');
const { verifyToken, isAdmin } = require('../middleware/Auth/authMiddleware');
const multer = require('multer');

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

router.get('/', verifyToken, isAdmin, alumniController.getAlumni);
router.post('/create', verifyToken, isAdmin, alumniController.createAlumni);
router.post('/bulk-upload', verifyToken, isAdmin, upload.single('file'), alumniController.bulkUploadAlumni);
router.patch('/:id', verifyToken, isAdmin, alumniController.updateAlumni);
router.delete('/:id', verifyToken, isAdmin, alumniController.deleteAlumni);

module.exports = router;
