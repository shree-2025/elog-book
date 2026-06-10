const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/Auth/authController');
const authController = new AuthController();
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/reset-password', verifyToken, authController.resetPassword.bind(authController));
router.post('/forgot-password', authController.forgotPassword.bind(authController));
router.post('/verify-otp', authController.verifyOtp.bind(authController));
router.post('/reset-password-otp', authController.resetPasswordOtp.bind(authController));

module.exports = router;
