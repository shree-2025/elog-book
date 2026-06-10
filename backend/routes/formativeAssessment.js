const express = require('express');
const router = express.Router();
const formativeAssessmentController = require('../controllers/formativeAssessmentController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '../uploads/');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        const studentName = req.user ? req.user.name.replace(/\s+/g, '_') : 'unknown';
        const studentId = req.user ? req.user.id : '0';
        const uniqueSuffix = Date.now();
        cb(null, `TE_${studentName}_${studentId}_${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext) && (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf')) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and image files are allowed!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter
});

// Formative Assessment Routes
router.post('/', verifyToken, formativeAssessmentController.createFormativeLog);
router.get('/', verifyToken, formativeAssessmentController.getFormativeLogs);
router.put('/:id', verifyToken, formativeAssessmentController.updateFormativeLog);
router.delete('/:id', verifyToken, formativeAssessmentController.deleteFormativeLog);

// Terminal Exam Routes
router.post('/terminal-exam', verifyToken, upload.single('file'), formativeAssessmentController.createTerminalExamLog);
router.get('/terminal-exam', verifyToken, formativeAssessmentController.getTerminalExamLogs);
router.put('/terminal-exam/:id', verifyToken, upload.single('file'), formativeAssessmentController.updateTerminalExamLog);
router.delete('/terminal-exam/:id', verifyToken, formativeAssessmentController.deleteTerminalExamLog);

module.exports = router;
