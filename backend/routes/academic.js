const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/moderators', verifyToken, academicController.getModerators);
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
        // req.user is set by verifyToken middleware if placed before multer
        const studentName = req.user ? req.user.name.replace(/\s+/g, '_') : 'unknown';
        const studentId = req.user ? req.user.id : '0';
        const uniqueSuffix = Date.now();
        cb(null, `BCBR_${studentName}_${studentId}_${uniqueSuffix}${path.extname(file.originalname)}`);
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

router.post('/lecture-attend', verifyToken, academicController.createLectureAttendLog);
router.post('/guest-lecture', verifyToken, academicController.createGuestLectureLog);
router.post('/teaching-activity', verifyToken, academicController.createTeachingActivityLog);
router.post('/cme', verifyToken, academicController.createCmeLog);
router.post('/group-discussion', verifyToken, academicController.createGroupDiscussionLog);
router.post('/seminar', verifyToken, academicController.createSeminarLog);
router.post('/journal-club', verifyToken, academicController.createJournalClubLog);
router.post('/bcbr', verifyToken, upload.single('certificate'), academicController.createBcbrLog);
router.post('/workshop', verifyToken, upload.single('certificate'), academicController.createWorkshopLog);
router.post('/departmental-meeting', verifyToken, academicController.createDepartmentalMeetingLog);
router.post('/case-presentation', verifyToken, academicController.createCasePresentationLog);
router.post('/aetcom', verifyToken, academicController.createAetcomLog);
router.get('/lecture', verifyToken, academicController.getAcademicLogs);
router.delete('/:id', verifyToken, academicController.deleteAcademicLog);
router.put('/:id', verifyToken, upload.single('certificate'), academicController.updateAcademicLog);

module.exports = router;
