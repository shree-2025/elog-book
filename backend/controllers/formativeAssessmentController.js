const db = require('../db');
const notificationController = require('./notificationController');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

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
                pass: process.env.SMTP_PASS
            },
            tls: {
                rejectUnauthorized: false
            }
        });
    }
    return cachedTransporter;
};

const ensureModerator = async (conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId }) => {
    if (moderatorId !== 'OTHERS') return moderatorId;

    // Check if user already exists
    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [otherModeratorEmail]);
    if (existing.length > 0) return existing[0].id;

    // Get student info for notifications
    const [studentInfo] = await conn.query(`
        SELECT s.department_id, u.name as student_name, d.name as dept_name, hod.email as hod_email
        FROM students s
        JOIN users u ON s.user_id = u.id
        JOIN departments d ON s.department_id = d.id
        LEFT JOIN users hod ON d.hod_id = hod.id
        WHERE s.user_id = ?
    `, [studentId]);

    const deptId = studentInfo[0]?.department_id || 1;
    const studentName = studentInfo[0]?.student_name || 'Student';
    const hodEmail = studentInfo[0]?.hod_email;

    // Create new user
    const defaultPassword = crypto.randomBytes(4).toString('hex');
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // Check if user already exists again just before insertion to be safe in high-concurrency
    const [existingFinal] = await conn.query('SELECT id FROM users WHERE email = ?', [otherModeratorEmail]);
    let finalUserId;

    if (existingFinal.length > 0) {
        finalUserId = existingFinal[0].id;
    } else {
        const [userResult] = await conn.query(
            'INSERT INTO users (organization_id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, otherModeratorName, otherModeratorEmail, hashedPassword, 'FACULTY']
        );
        finalUserId = userResult.insertId;

        // Get admin_id
        const [adminRows] = await conn.query('SELECT id FROM users WHERE organization_id = ? AND role IN ("ADMIN", "PRINCIPAL") LIMIT 1', [req.user.organizationId || 1]);
        const adminId = adminRows.length ? adminRows[0].id : null;
        if (!adminId) throw new Error('No administrator found for organization');

        // Find "Moderator" department
        const [modDept] = await conn.query('SELECT id FROM departments WHERE name = "Moderator" AND organization_id = ? LIMIT 1', [req.user.organizationId || 1]);
        let finalDeptId;
        if (modDept.length === 0) {
            // Create "Moderator" department if it doesn't exist
            const [newDept] = await conn.query(
                'INSERT INTO departments (organization_id, name, created_at) VALUES (?, ?, NOW())',
                [req.user.organizationId || 1, 'Moderator']
            );
            finalDeptId = newDept.insertId;
            console.log('[EmailDebug] Created new "Moderator" department with ID:', finalDeptId);
        } else {
            finalDeptId = modDept[0].id;
        }

        await conn.query(
            'INSERT INTO faculty (organization_id, admin_id, department_id, user_id, designation) VALUES (?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, adminId, finalDeptId, finalUserId, 'Faculty']
        );

        // Send Emails
        const transporter = getEmailTransporter();
        console.log('[EmailDebug] Attempting to send credentials to:', otherModeratorEmail);
        if (transporter) {
            const loginUrl = process.env.FRONTEND_URL;
            const mailOptions = {
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to: otherModeratorEmail,
                subject: 'Action Required: Moderator Access Granted',
                html: `
                    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                        <div style="background: #0ea5e9; padding: 24px; text-align: center;">
                            <h1 style="color: white; margin: 0; font-size: 24px;">eLogbook</h1>
                        </div>
                        <div style="padding: 32px; background: white;">
                            <h2 style="color: #0f172a; margin-top: 0;">Moderator Access Granted</h2>
                            <p>Hello <strong>${otherModeratorName}</strong>,</p>
                            <p>Student <strong>${studentName}</strong> has added you as a moderator for their <strong>Formative Assessment</strong> entries.</p>
                            
                            <p>Please use the following temporary credentials to access the system:</p>
                            
                            <div style="background: #f8fafc; padding: 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #e2e8f0;">
                                <p style="margin: 0 0 12px 0; font-size: 14px; color: #64748b; text-transform: uppercase; tracking-wider; font-weight: bold;">Login Credentials</p>
                                <p style="margin: 8px 0;"><strong>Email:</strong> ${otherModeratorEmail}</p>
                                <p style="margin: 8px 0;"><strong>Password:</strong> <span style="font-family: monospace; background: #e0f2fe; padding: 4px 8px; border-radius: 4px; color: #0369a1; font-weight: bold; font-size: 16px;">${defaultPassword}</span></p>
                            </div>

                            <div style="text-align: center; margin: 32px 0;">
                                <a href="${loginUrl}" style="background: #0ea5e9; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(14, 165, 233, 0.2);">
                                    Login to eLogbook
                                </a>
                            </div>

                            <p style="color: #64748b; font-size: 14px; line-height: 1.5;">
                                <strong>Important:</strong> For security reasons, you will be required to change this temporary password upon your first login.
                            </p>
                        </div>
                        <div style="background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8;">
                            &copy; ${new Date().getFullYear()} eLogbook System • Professional Education Management
                        </div>
                    </div>
                `
            };

            try {
                console.log('[EmailDebug] verify() start...');
                await transporter.verify();
                console.log('[EmailDebug] verify() success');

                const info = await transporter.sendMail(mailOptions);
                console.log('[EmailDebug] Credential email sent successfully:', info.messageId);

                if (hodEmail) {
                    const hodInfo = await transporter.sendMail({
                        from: process.env.SMTP_FROM || process.env.SMTP_USER,
                        to: hodEmail,
                        subject: 'New Moderator Added',
                        html: `<p>New moderator ${otherModeratorName} added by student ${studentName}.</p>`
                    });
                    console.log('[EmailDebug] HOD notification sent successfully:', hodInfo.messageId);
                }
            } catch (mailError) {
                console.error('[EmailDebug] FAILED to send email:', mailError);
                throw new Error(`Email delivery failed: ${mailError.message}`);
            }
        } else {
            console.error('[EmailDebug] Transporter could not be created. Check SMTP environment variables.');
            throw new Error('Email configuration missing or invalid');
        }
    }

    return finalUserId;
};

exports.createFormativeLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, category, score, moderatorId, otherModeratorName, otherModeratorEmail, sectionId, activityId } = req.body;

        let logDateOnly = date;
        if (date && date.includes('T')) [logDateOnly] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            `INSERT INTO formative_assessment_logs 
            (student_id, activity_id, section_id, date, topic, category, score, moderator_id, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [studentId, activityId || null, sectionId || null, logDateOnly, topic, category, score || null, finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `FA_${result.insertId}`;
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Formative Assessment');
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Formative Assessment entry created', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[FormativeAssessment CreateError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};

exports.getFormativeLogs = async (req, res) => {
    try {
        const user = req.user;
        let query = `
            SELECT f.*, u.name as student_name, m.name as moderator_name, la.name as activity_name
            FROM formative_assessment_logs f
            JOIN users u ON f.student_id = u.id
            LEFT JOIN users m ON f.moderator_id = m.id
            LEFT JOIN log_activities la ON f.activity_id = la.id
        `;
        let params = [];

        if (user.role === 'STUDENT') {
            query += ' WHERE f.student_id = ?';
            params.push(user.id);
        } else if (user.role === 'FACULTY') {
            query += ' JOIN students s ON f.student_id = s.user_id WHERE (s.faculty_id = ? OR f.moderator_id = ?) AND f.status != "DRAFT"';
            params.push(user.id, user.id);
        }

        query += ' ORDER BY f.date DESC';
        const [logs] = await db.query(query, params);
        res.json(logs);
    } catch (error) {
        console.error('[FormativeAssessment GetError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateFormativeLog = async (req, res) => {
    let conn;
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const { date, topic, category, score, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        const realId = id.replace('FA_', '');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        let logDateOnly = date;
        if (date && date.includes('T')) [logDateOnly] = date.split('T');

        const [oldLog] = await conn.query('SELECT status FROM formative_assessment_logs WHERE id = ?', [realId]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        await conn.query(
            `UPDATE formative_assessment_logs 
            SET date = ?, topic = ?, category = ?, score = ?, moderator_id = ?, status = 'PENDING_FACULTY'
            WHERE id = ? AND student_id = ?`,
            [logDateOnly, topic, category, score || null, finalModeratorId || null, realId, studentId]
        );

        await conn.commit();

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `FA_${realId}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `FA_${realId}`, false);
        }
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Formative Assessment');
        }

        res.json({ message: 'Formative Assessment entry updated' });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[FormativeAssessment UpdateError]:', error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        if (conn) conn.release();
    }
};

exports.deleteFormativeLog = async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const realId = id.replace('FA_', '');

        await db.query('DELETE FROM formative_assessment_logs WHERE id = ? AND student_id = ?', [realId, studentId]);
        res.json({ message: 'Formative Assessment entry deleted' });
    } catch (error) {
        console.error('[FormativeAssessment DeleteError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Terminal Exam Methods ---

exports.createTerminalExamLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, examNumber, activityId } = req.body;
        const filePath = req.file ? `/uploads/${req.file.filename}` : null;

        let logDateOnly = date;
        if (date && date.includes('T')) [logDateOnly] = date.split('T');

        const [result] = await db.query(
            `INSERT INTO terminal_exam_logs (student_id, activity_id, date, exam_number, file_path, status) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [studentId, activityId || null, logDateOnly, examNumber, filePath, 'PENDING_FACULTY']
        );

        const logId = `TE_${result.insertId}`;
        await notificationController.notifyLogSubmission(studentId, logId, false);

        res.status(201).json({ message: 'Terminal Exam entry created', logId });
    } catch (error) {
        console.error('[TerminalExam CreateError]:', error);
        res.status(500).json({ message: 'Server error creating terminal exam log' });
    }
};

exports.getTerminalExamLogs = async (req, res) => {
    try {
        const user = req.user;
        let query = `
            SELECT t.*, u.name as student_name, la.name as activity_name
            FROM terminal_exam_logs t
            JOIN users u ON t.student_id = u.id
            LEFT JOIN log_activities la ON t.activity_id = la.id
        `;
        let params = [];

        if (user.role === 'STUDENT') {
            query += ' WHERE t.student_id = ?';
            params.push(user.id);
        } else if (user.role === 'FACULTY') {
            query += ' JOIN students s ON t.student_id = s.user_id WHERE s.faculty_id = ? AND t.status != "DRAFT"';
            params.push(user.id);
        }

        query += ' ORDER BY t.date DESC';
        const [logs] = await db.query(query, params);
        res.json(logs);
    } catch (error) {
        console.error('[TerminalExam GetError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateTerminalExamLog = async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const { date, examNumber } = req.body;
        const realId = id.replace('TE_', '');
        const filePath = req.file ? `/uploads/${req.file.filename}` : null;

        let logDateOnly = date;
        if (date && date.includes('T')) [logDateOnly] = date.split('T');

        const [oldLog] = await db.query('SELECT status FROM terminal_exam_logs WHERE id = ?', [realId]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let query = 'UPDATE terminal_exam_logs SET date = ?, exam_number = ?, status = "PENDING_FACULTY"';
        let params = [logDateOnly, examNumber];

        if (filePath) {
            query += ', file_path = ?';
            params.push(filePath);
        }

        query += ' WHERE id = ? AND student_id = ?';
        params.push(realId, studentId);

        await db.query(query, params);

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `TE_${realId}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `TE_${realId}`, false);
        }

        res.json({ message: 'Terminal Exam entry updated' });
    } catch (error) {
        console.error('[TerminalExam UpdateError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteTerminalExamLog = async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const realId = id.replace('TE_', '');

        await db.query('DELETE FROM terminal_exam_logs WHERE id = ? AND student_id = ?', [realId, studentId]);
        res.json({ message: 'Terminal Exam entry deleted' });
    } catch (error) {
        console.error('[TerminalExam DeleteError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
