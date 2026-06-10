const express = require('express');
const router = express.Router();
const orgController = require('../controllers/organizationController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

router.get('/', verifyToken, orgController.getOrganization);
router.put('/', verifyToken, upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'logbook_logo', maxCount: 1 }]), orgController.updateOrganization);

module.exports = router;
