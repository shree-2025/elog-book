const express = require('express');
const router = express.Router();
const clinicalController = require('../controllers/clinicalController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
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

// Rotation Posting Routes
router.post('/rotation', clinicalController.createRotationLog);
router.get('/rotation', clinicalController.getRotationLogs);
router.put('/rotation/:id', clinicalController.updateRotationLog);
router.delete('/rotation/:id', clinicalController.deleteRotationLog);

// DRP Routes
router.post('/drp', upload.single('evidence'), clinicalController.createDrpLog);
router.get('/drp', clinicalController.getDrpLogs);
router.put('/drp/:id', upload.single('evidence'), clinicalController.updateDrpLog);
router.delete('/drp/:id', clinicalController.deleteDrpLog);

// Clinical Activity Routes
router.post('/clinical-activity', clinicalController.createClinicalActivityLog);
router.get('/clinical-activity', clinicalController.getClinicalActivityLogs);
router.put('/clinical-activity/:id', clinicalController.updateClinicalActivityLog);
router.delete('/clinical-activity/:id', clinicalController.deleteClinicalActivityLog);

// Lab Activity Routes
router.post('/lab-activity', clinicalController.createLabActivityLog);
router.get('/lab-activity', clinicalController.getLabActivityLogs);
router.put('/lab-activity/:id', clinicalController.updateLabActivityLog);
router.delete('/lab-activity/:id', clinicalController.deleteLabActivityLog);

// Field Work Routes
router.post('/field-work', clinicalController.createFieldWorkLog);
router.get('/field-work', clinicalController.getFieldWorkLogs);
router.put('/field-work/:id', clinicalController.updateFieldWorkLog);
router.delete('/field-work/:id', clinicalController.deleteFieldWorkLog);

// Health Camp Routes
router.post('/health-camp', clinicalController.createHealthCampLog);
router.get('/health-camp', clinicalController.getHealthCampLogs);
router.put('/health-camp/:id', clinicalController.updateHealthCampLog);
router.delete('/health-camp/:id', clinicalController.deleteHealthCampLog);

module.exports = router;
