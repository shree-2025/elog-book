const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');
const multer = require('multer');
const upload = multer({ 
    dest: 'uploads/',
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.get('/profile', verifyToken, userController.getProfile);
router.patch('/profile', verifyToken, upload.single('profile_photo'), userController.updateProfile);
router.patch('/profile/password', verifyToken, userController.updatePassword);
router.get('/', verifyToken, userController.getUsers);
router.post('/create', verifyToken, userController.createUser);
router.post('/bulk-create', verifyToken, upload.single('file'), userController.bulkCreateUsers);
router.get('/faculty/all', verifyToken, userController.getAllFaculty);
router.get('/mentor/:mentorId/students', verifyToken, userController.getStudentsByMentor);
router.get('/:id', verifyToken, userController.getUserDetails);
router.patch('/:id', verifyToken, userController.updateUser);
router.delete('/:id', verifyToken, userController.deleteUser);
router.get('/:id/stats', verifyToken, userController.getUserStats);

module.exports = router;

