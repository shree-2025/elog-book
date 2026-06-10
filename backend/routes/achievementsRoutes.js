const express = require('express');
const router = express.Router();
const achievementsController = require('../controllers/achievementsController');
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
        const uniqueSuffix = Date.now();
        cb(null, `ACH_${studentName}_${uniqueSuffix}${path.extname(file.originalname)}`);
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

router.use(verifyToken);

// Curricular Achievements CRUD
router.post('/', upload.single('evidence'), achievementsController.createAchievement);
router.get('/', achievementsController.getAchievements);
router.put('/:id', upload.single('evidence'), achievementsController.updateAchievement);
router.delete('/:id', achievementsController.deleteAchievement);

module.exports = router;
