const BaseController = require('../baseController');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { syncStudentProfile } = require('../../utils/userUtils');

let cachedTransporter = null;

const getEmailTransporter = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return null;
    }

    if (!cachedTransporter) {
        cachedTransporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
            tls: {
                rejectUnauthorized: false
            }
        });
    }

    return cachedTransporter;
};

class AuthController extends BaseController {
    constructor() {
        super();
    }

    async register(req, res) {
        // Disabled self-registration for now, but keeping code if needed or for Admin
        res.status(403).json({ message: 'Self-registration is disabled. Contact administrator.' });
    }

    async login(req, res) {
        const { email, password } = req.body;
        console.log('[Auth] Login attempt for:', email);

        try {
            const users = await this.executeQuery(
                `SELECT 
                    u.*, 
                    d.name as department,
                    d.id as departmentId,
                    d.status as department_status,
                    o.name as organizationName,
                    m.name as mentor_name,
                    h.name as hod_name
                 FROM users u
                 LEFT JOIN students s ON u.id = s.user_id
                 LEFT JOIN faculty f ON u.id = f.user_id
                 LEFT JOIN users m ON m.id = s.faculty_id
                 LEFT JOIN departments d ON d.id = COALESCE(
                    (SELECT id FROM departments WHERE hod_id = u.id LIMIT 1),
                    f.department_id,
                    s.department_id
                 )
                 LEFT JOIN users h ON h.id = d.hod_id
                 LEFT JOIN organizations o ON u.organization_id = o.id
                 WHERE u.email = ?`,
                [email]
            );

            if (users.length === 0) {
                console.log('[Auth] User not found:', email);
                return this.handleValidationError(res, 'Invalid credentials');
            }

            const user = users[0];
            console.log('[Auth] User found, role:', user.role);

            const isMatch = await bcrypt.compare(password, user.password);
            console.log('[Auth] Password match:', isMatch);

            if (!isMatch) {
                return this.handleValidationError(res, 'Invalid credentials');
            }

            // Check if user account is active (Admin is always allowed)
            if (user.role !== 'ADMIN' && user.status === 'INACTIVE') {
                console.log('[Auth] Login blocked: User account INACTIVE for', email);
                return this.handleValidationError(res, 'Your account is currently inactive. Please contact the administrator.');
            }

            // Check if department is active (Admin is always allowed)
            if (user.role !== 'ADMIN' && user.department_status === 'INACTIVE') {
                console.log('[Auth] Login blocked: Department INACTIVE for', email);
                return this.handleValidationError(res, 'Your department has been deactivated. Please contact the administrator.');
            }

            const token = jwt.sign(
                { id: user.id, role: user.role, name: user.name, department: user.department, departmentId: user.departmentId, organizationId: user.organization_id, organizationName: user.organizationName },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            // Check if password reset is required (false means it IS required, as default is FALSE)
            // is_password_changed = 0 (false) => Reset Required
            // is_password_changed = 1 (true) => OK
            const requirePasswordReset = user.is_password_changed === 0;

            return this.sendSuccess(res, {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    department: user.department,
                    departmentId: user.departmentId,
                    organizationName: user.organizationName,
                    mentor_name: user.mentor_name,
                    hod_name: user.hod_name,
                    tenantId: 'default'
                },
                requirePasswordReset
            });
        } catch (error) {
            return this.handleError(res, error, 'Server error');
        }
    }
async resetPassword(req, res) {
        const { userId, newPassword } = req.body;

        // Check if user is resetting their own password
        // req.user is populated by verifyToken middleware
        // userId from body should match token id
        if (req.user.id !== parseInt(userId)) {
            return this.handleForbiddenError(res, "Unauthorized to change another user's password");
        }

        try {
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await this.executeQuery(
                'UPDATE users SET password = ?, is_password_changed = TRUE WHERE id = ?',
                [hashedPassword, userId]
            );

            return this.sendSuccess(res, {}, 'Password updated successfully');
        } catch (error) {
            return this.handleError(res, error, 'Server error');
        }
    }

    async forgotPassword(req, res) {
        const { email } = req.body;
        try {
            const users = await this.executeQuery('SELECT id, name FROM users WHERE email = ?', [email]);
            if (users.length === 0) {
                return this.handleNotFoundError(res, 'User with this email not found');
            }

            const user = users[0];
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            // Create a temporary token containing the email and OTP
            // This makes the process stateless (no DB storage required)
            const otpToken = jwt.sign(
                { email, otp, purpose: 'otp_verification' },
                process.env.JWT_SECRET,
                { expiresIn: '10m' }
            );

            const mailOptions = {
                from: process.env.SMTP_USER,
                to: email,
                subject: 'Password Reset OTP - eLogbook',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; rounded: 8px;">
                        <h2 style="color: #0369a1; text-align: center;">eLogbook Password Reset</h2>
                        <p>Hello ${user.name},</p>
                        <p>You requested to reset your password. Please use the following One-Time Password (OTP) to proceed:</p>
                        <div style="background-color: #f0f9ff; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; color: #0369a1; letter-spacing: 5px; margin: 20px 0;">
                            ${otp}
                        </div>
                        <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                        <p style="font-size: 12px; color: #666; text-align: center;">This is an automated message, please do not reply.</p>
                    </div>
                `
            };

            const transporter = getEmailTransporter();
            if (transporter) {
                await transporter.sendMail(mailOptions);
            } else {
                throw new Error('Email service not configured');
            }
            return this.sendSuccess(res, { otpToken }, 'OTP sent to your email');
        } catch (error) {
            return this.handleError(res, error, 'Error sending OTP');
        }
    }

    async verifyOtp(req, res) {
        const { email, otp, otpToken } = req.body;
        try {
            if (!otpToken) {
                return this.handleValidationError(res, 'Missing token');
            }

            const decoded = jwt.verify(otpToken, process.env.JWT_SECRET);

            if (decoded.email !== email || decoded.otp !== otp || decoded.purpose !== 'otp_verification') {
                return this.handleValidationError(res, 'Invalid or expired OTP');
            }

            // OTP is valid. Now generate a token that allows password reset.
            const resetAuthToken = jwt.sign(
                { email, purpose: 'password_reset' },
                process.env.JWT_SECRET,
                { expiresIn: '5m' }
            );

            return this.sendSuccess(res, { resetAuthToken }, 'OTP verified successfully');
        } catch (error) {
            return this.handleValidationError(res, 'Invalid or expired OTP session');
        }
    }

    async resetPasswordOtp(req, res) {
        const { email, resetAuthToken, newPassword } = req.body;
        try {
            if (!resetAuthToken) {
                return this.handleValidationError(res, 'Missing reset authorization token');
            }

            const decoded = jwt.verify(resetAuthToken, process.env.JWT_SECRET);

            if (decoded.email !== email || decoded.purpose !== 'password_reset') {
                return this.handleValidationError(res, 'Invalid or expired reset session');
            }

            const users = await this.executeQuery('SELECT id FROM users WHERE email = ?', [email]);
            if (users.length === 0) {
                return this.handleNotFoundError(res, 'User not found');
            }

            const userId = users[0].id;
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await this.executeQuery(
                'UPDATE users SET password = ?, is_password_changed = TRUE WHERE id = ?',
                [hashedPassword, userId]
            );

            return this.sendSuccess(res, {}, 'Password reset successful');
        } catch (error) {
            return this.handleValidationError(res, 'Invalid or expired reset session');
        }
    }
}

module.exports = AuthController;
