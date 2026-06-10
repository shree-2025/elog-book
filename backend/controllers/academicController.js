const db = require('../db');
const notificationController = require('./notificationController');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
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

exports.getModerators = async (req, res) => {
    try {
        const orgId = req.user.organizationId || 1;

        const [faculty] = await db.query(`
            SELECT u.id, u.name, u.email, f.designation, u.id as user_id, d.name as department_name
            FROM users u
            JOIN faculty f ON u.id = f.user_id
            JOIN departments d ON f.department_id = d.id
            WHERE u.organization_id = ? AND u.status = 'ACTIVE'
            ORDER BY d.name ASC, u.name ASC
        `, [orgId]);

        res.json(faculty);
    } catch (error) {
        console.error('[AcademicController GetModeratorsError]:', error);
        res.status(500).json({ message: 'Server error fetching moderators' });
    }
};

exports.createLectureAttendLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId } = req.body;

        // Split date and time from the combined string (e.g. 2026-05-05T14:30)
        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        
        if (date && date.includes('T')) {
            [logDateOnly, logTime] = date.split('T');
        }

        // Lecture Attended does not require faculty approval - auto-approved
        const initialStatus = 'APPROVED';

        const [result] = await db.query(
            'INSERT INTO lecture_attend_logs (student_id, activity_id, date, time, topic, status, approval_date) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, initialStatus]
        );

        const logId = `L_${result.insertId}`;

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, 'CREATE', result.insertId, 'LOG', studentId, req.user.role, `Created Lecture log (ID ${logId}); status set to ${initialStatus}`]
        );

        res.status(201).json({ message: 'Lecture log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateLectureError]:', error);
        res.status(500).json({ message: 'Server error creating academic log' });
    }
};

exports.createGuestLectureLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, guestName, guestDetails } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        
        if (date && date.includes('T')) {
            [logDateOnly, logTime] = date.split('T');
        }

        const initialStatus = 'PENDING_FACULTY';

        const [result] = await db.query(
            'INSERT INTO guest_lecture_logs (student_id, activity_id, date, time, topic, guest_name, guest_details, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, guestName, guestDetails, initialStatus]
        );

        const logId = `GL_${result.insertId}`;

        // Send submission notification
        await notificationController.notifyLogSubmission(studentId, logId, false);

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, 'CREATE', result.insertId, 'LOG', studentId, req.user.role, `Created Guest Lecture log (ID ${logId}); status set to ${initialStatus}`]
        );

        res.status(201).json({ message: 'Guest Lecture log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateGuestError]:', error);
        res.status(500).json({ message: 'Server error creating guest lecture log' });
    }
};

exports.createTeachingActivityLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, attendedBy } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        
        if (date && date.includes('T')) {
            [logDateOnly, logTime] = date.split('T');
        }

        const initialStatus = 'PENDING_FACULTY';

        const [result] = await db.query(
            'INSERT INTO teaching_activity_logs (student_id, activity_id, date, time, topic, attended_by, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, attendedBy, initialStatus]
        );

        const logId = `TA_${result.insertId}`;

        // Send submission notification
        await notificationController.notifyLogSubmission(studentId, logId, false);

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, 'CREATE', result.insertId, 'LOG', studentId, req.user.role, `Created Teaching Activity log (ID ${logId}); status set to ${initialStatus}`]
        );

        res.status(201).json({ message: 'Teaching Activity log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateTeachingError]:', error);
        res.status(500).json({ message: 'Server error creating teaching activity log' });
    }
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
            const loginUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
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
                            <p>Student <strong>${studentName}</strong> has added you as a moderator for their <strong>Academic Logbook</strong> entries.</p>
                            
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

exports.createCmeLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        
        if (date && date.includes('T')) {
            [logDateOnly, logTime] = date.split('T');
        }

        const initialStatus = 'PENDING_FACULTY';

        const [result] = await db.query(
            'INSERT INTO cme_logs (student_id, activity_id, date, time, topic, status) VALUES (?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, initialStatus]
        );

        const logId = `CME_${result.insertId}`;

        // Send submission notification
        await notificationController.notifyLogSubmission(studentId, logId, false);

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, 'CREATE', result.insertId, 'LOG', studentId, req.user.role, `Created CME log (ID ${logId}); status set to ${initialStatus}`]
        );

        res.status(201).json({ message: 'CME log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateCmeError]:', error);
        res.status(500).json({ message: 'Server error creating CME log' });
    }
};

exports.createGroupDiscussionLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO group_discussion_logs (student_id, activity_id, date, time, topic, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `GD_${result.insertId}`;

        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Group Discussion log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[AcademicController CreateGDError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};

exports.createSeminarLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, presentedAttended, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO seminar_logs (student_id, activity_id, date, time, topic, presented_attended, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, presentedAttended, finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `SEM_${result.insertId}`;

        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Seminar log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[AcademicController CreateSeminarError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};


exports.createJournalClubLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, presentedAttended, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO journal_club_logs (student_id, activity_id, date, time, topic, presented_attended, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, presentedAttended, finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `JC_${result.insertId}`;

        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Journal Club log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[AcademicController CreateJCError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};

exports.createCasePresentationLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, presentedAttended, patientId, diagnosis, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO case_presentation_logs (student_id, activity_id, date, time, patient_id, diagnosis, presented_attended, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, patientId, diagnosis || topic || title, presentedAttended, finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `CP_${result.insertId}`;

        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, diagnosis || topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Case Presentation log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[AcademicController CreateCPError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};

exports.createBcbrLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId } = req.body;
        const certificatePath = req.file ? `/uploads/${req.file.filename}` : null;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        const [result] = await db.query(
            'INSERT INTO bcbr_logs (student_id, activity_id, date, time, topic, certificate_path, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, certificatePath, 'PENDING_FACULTY']
        );

        const logId = `BCBR_${result.insertId}`;
        await notificationController.notifyLogSubmission(studentId, logId, false);

        res.status(201).json({ message: 'BCBR log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateBCBRError]:', error);
        res.status(500).json({ message: 'Server error creating BCBR log' });
    }
};

exports.createAetcomLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, moderatorId } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        const initialStatus = 'PENDING_FACULTY';

        const [result] = await db.query(
            'INSERT INTO aetcom_logs (student_id, activity_id, section_id, date, time, topic, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, req.body.sectionId || null, logDateOnly, logTime, topic || title, moderatorId || null, initialStatus]
        );

        const logId = `AE_${result.insertId}`;

        if (moderatorId) {
            await notificationController.notifyModeratorAssignment(studentId, moderatorId, topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.organizationId || 1, 'CREATE', result.insertId, 'LOG', studentId, req.user.role, `Created AETCOM log (ID ${logId}); status set to ${initialStatus}`]
        );

        res.status(201).json({ message: 'AETCOM log created successfully', logId });
    } catch (error) {
        console.error('[AcademicController CreateAetcomError]:', error);
        res.status(500).json({ message: 'Server error creating AETCOM log' });
    }
};

exports.getAcademicLogs = async (req, res) => {
    const user = req.user;
    const { studentId: filterStudentId } = req.query;
    
    const buildQuery = (tableName, prefix, whereClause = '') => `
        SELECT CAST(CONCAT('${prefix}_', l.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               CAST('LOG' AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
               l.student_id, 
               l.activity_id,
               la.section_id,
               CAST(u.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
               s.department_id, 
               CAST(CONCAT(l.date, ' ', l.time) AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
               CAST(l.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
               CAST(CASE 
                    WHEN '${prefix}' = 'L' THEN 'Lecture Attend' 
                    WHEN '${prefix}' = 'GL' THEN 'Guest Lecture'
                    WHEN '${prefix}' = 'TA' THEN 'Teaching Activity'
                    WHEN '${prefix}' = 'GD' THEN 'Group Discussion'
                    WHEN '${prefix}' = 'SEM' THEN 'Seminar'
                    WHEN '${prefix}' = 'JC' THEN 'Journal Club'
                    WHEN '${prefix}' = 'CP' THEN 'Case Presentation'
                    WHEN '${prefix}' = 'BCBR' THEN 'BCBR'
                    WHEN '${prefix}' = 'W' THEN 'Workshop'
                    WHEN '${prefix}' = 'DM' THEN 'Inter Departmental Meeting'
                    WHEN '${prefix}' = 'AE' THEN 'AETCOM'
                    ELSE 'CME'
               END AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
               CAST(${prefix === 'CP' ? 'l.diagnosis' : 'l.topic'} AS CHAR) COLLATE utf8mb4_unicode_ci as topic,
               CAST(${prefix === 'CP' ? 'l.patient_id' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as patient_id,
               CAST(${prefix === 'BCBR' || prefix === 'W' ? 'l.certificate_path' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as certificate_path,
               CAST(${prefix === 'GL' ? 'l.guest_name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_name,
               CAST(${prefix === 'GL' ? 'l.guest_details' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_details,
               CAST(${prefix === 'TA' ? 'l.attended_by' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as attended_by,
               CAST(${prefix === 'GD' || prefix === 'SEM' || prefix === 'JC' || prefix === 'CP' || prefix === 'DM' ? 'm.name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_name,
               ${prefix === 'GD' || prefix === 'SEM' || prefix === 'JC' || prefix === 'CP' || prefix === 'DM' ? 'l.moderator_id' : 'NULL'} as moderator_id,
               CAST(${prefix === 'SEM' || prefix === 'JC' || prefix === 'CP' ? 'l.presented_attended' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as presented_attended,
               CAST(u.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
               CAST(s.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
               CAST(d.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
               CAST(l.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
               l.approval_date,
               CAST(${prefix === 'W' ? 'l.workshop_type' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as workshop_type,
               CAST(${prefix === 'DM' ? 'l.meeting_type' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as meeting_type
        FROM ${tableName} l
        JOIN users u ON l.student_id = u.id
        JOIN students s ON l.student_id = s.user_id
        JOIN departments d ON s.department_id = d.id
        LEFT JOIN log_activities la ON l.activity_id = la.id
        ${prefix === 'GD' || prefix === 'SEM' || prefix === 'JC' || prefix === 'CP' || prefix === 'DM' ? 'LEFT JOIN users m ON l.moderator_id = m.id' : ''}
        ${whereClause}
    `;

    let filters = [];
    let queryParams = [];

    if (user.role === 'STUDENT') {
        filters.push('l.student_id = ?');
        queryParams.push(user.id);
    } else if (user.role === 'FACULTY') {
        const facultyFilter = (prefix) => {
            const hasModerator = ['GD', 'SEM', 'JC', 'CP', 'DM'].includes(prefix);
            if (hasModerator) {
                return '((l.moderator_id IS NULL AND s.faculty_id = ?) OR (l.moderator_id = ?)) AND l.status != "DRAFT"';
            } else {
                return 's.faculty_id = ? AND l.status != "DRAFT"';
            }
        };

        const buildWithFilter = (tableName, prefix) => {
            const f = facultyFilter(prefix);
            const where = ' WHERE ' + [...(filterStudentId ? ['l.student_id = ?'] : []), f].join(' AND ');
            return buildQuery(tableName, prefix, where);
        };

        const getParams = (prefix) => {
            const hasModerator = ['GD', 'SEM', 'JC', 'CP', 'DM'].includes(prefix);
            return [...(filterStudentId ? [filterStudentId] : []), user.id, ...(hasModerator ? [user.id] : [])];
        };

        const lectureQuery = buildWithFilter('lecture_attend_logs', 'L');
        const guestQuery = buildWithFilter('guest_lecture_logs', 'GL');
        const teachingQuery = buildWithFilter('teaching_activity_logs', 'TA');
        const cmeQuery = buildWithFilter('cme_logs', 'CME');
        const gdQuery = buildWithFilter('group_discussion_logs', 'GD');
        const semQuery = buildWithFilter('seminar_logs', 'SEM');
        const jcQuery = buildWithFilter('journal_club_logs', 'JC');
        const cpQuery = buildWithFilter('case_presentation_logs', 'CP');
        const bcbrQuery = buildWithFilter('bcbr_logs', 'BCBR');
        const workshopQuery = buildWithFilter('workshop_logs', 'W');
        const dmQuery = buildWithFilter('departmental_meeting_logs', 'DM');
        const aetcomQuery = buildWithFilter('aetcom_logs', 'AE');

        const finalQuery = `(${lectureQuery}) UNION ALL (${guestQuery}) UNION ALL (${teachingQuery}) UNION ALL (${cmeQuery}) UNION ALL (${gdQuery}) UNION ALL (${semQuery}) UNION ALL (${jcQuery}) UNION ALL (${cpQuery}) UNION ALL (${bcbrQuery}) UNION ALL (${workshopQuery}) UNION ALL (${dmQuery}) UNION ALL (${aetcomQuery}) ORDER BY date DESC`;
        
        const allParams = [
            ...getParams('L'), ...getParams('GL'), ...getParams('TA'), ...getParams('CME'), 
            ...getParams('GD'), ...getParams('SEM'), ...getParams('JC'), ...getParams('CP'), 
            ...getParams('BCBR'), ...getParams('W'), ...getParams('DM'), ...getParams('AE')
        ];

        try {
            const [logs] = await db.query(finalQuery, allParams);
            return res.json(logs);
        } catch (error) {
            console.error('[AcademicController GetFacultyError]:', error);
            return res.status(500).json({ message: 'Server error fetching logs' });
        }
    } else if (user.role === 'HOD') {
        filters.push('s.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1) AND l.status != "DRAFT"');
        queryParams.push(user.id);
        if (filterStudentId) {
            filters.push('l.student_id = ?');
            queryParams.push(filterStudentId);
        }
    }

    const whereClause = filters.length > 0 ? ' WHERE ' + filters.join(' AND ') : '';
    const finalQuery = `(${buildQuery('lecture_attend_logs', 'L', whereClause)}) UNION ALL (${buildQuery('guest_lecture_logs', 'GL', whereClause)}) UNION ALL (${buildQuery('teaching_activity_logs', 'TA', whereClause)}) UNION ALL (${buildQuery('cme_logs', 'CME', whereClause)}) UNION ALL (${buildQuery('group_discussion_logs', 'GD', whereClause)}) UNION ALL (${buildQuery('seminar_logs', 'SEM', whereClause)}) UNION ALL (${buildQuery('journal_club_logs', 'JC', whereClause)}) UNION ALL (${buildQuery('case_presentation_logs', 'CP', whereClause)}) UNION ALL (${buildQuery('bcbr_logs', 'BCBR', whereClause)}) UNION ALL (${buildQuery('workshop_logs', 'W', whereClause)}) UNION ALL (${buildQuery('departmental_meeting_logs', 'DM', whereClause)}) UNION ALL (${buildQuery('aetcom_logs', 'AE', whereClause)}) ORDER BY date DESC`;

    try {
        const [logs] = await db.query(finalQuery, Array(12).fill(queryParams).flat());
        res.json(logs);
    } catch (error) {
        console.error('[AcademicController GetError]:', error);
        res.status(500).json({ message: 'Server error fetching academic logs' });
    }
};

exports.deleteAcademicLog = async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.id;

        // Determine table from prefix
        let tableName = '';
        let realId = '';

        if (id.startsWith('L_')) {
            tableName = 'lecture_attend_logs';
            realId = id.replace('L_', '');
        } else if (id.startsWith('GL_')) {
            tableName = 'guest_lecture_logs';
            realId = id.replace('GL_', '');
        } else if (id.startsWith('TA_')) {
            tableName = 'teaching_activity_logs';
            realId = id.replace('TA_', '');
        } else if (id.startsWith('GD_')) {
            tableName = 'group_discussion_logs';
            realId = id.replace('GD_', '');
        } else if (id.startsWith('SEM_')) {
            tableName = 'seminar_logs';
            realId = id.replace('SEM_', '');
        } else if (id.startsWith('JC_')) {
            tableName = 'journal_club_logs';
            realId = id.replace('JC_', '');
        } else if (id.startsWith('CP_')) {
            tableName = 'case_presentation_logs';
            realId = id.replace('CP_', '');
        } else if (id.startsWith('BCBR_')) {
            tableName = 'bcbr_logs';
            realId = id.replace('BCBR_', '');
        } else if (id.startsWith('CME_')) {
            tableName = 'cme_logs';
            realId = id.replace('CME_', '');
        } else if (id.startsWith('W_')) {
            tableName = 'workshop_logs';
            realId = id.replace('W_', '');
        } else if (id.startsWith('DM_')) {
            tableName = 'departmental_meeting_logs';
            realId = id.replace('DM_', '');
        } else if (id.startsWith('AE_')) {
            tableName = 'aetcom_logs';
            realId = id.replace('AE_', '');
        }

        if (!tableName) return res.status(400).json({ message: 'Invalid log ID format' });

        const [row] = await db.query(`SELECT * FROM ${tableName} WHERE id = ?`, [realId]);
        if (row && row.length > 0) {
            const certPath = row[0].certificate_path || row[0].evidence_url;
            if (certPath) {
                const fullPath = path.join(__dirname, '..', certPath);
                if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
            }
        }

        const [result] = await db.query(
            `DELETE FROM ${tableName} WHERE id = ? AND student_id = ?`,
            [realId, studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Log not found or unauthorized' });
        }

        res.json({ message: 'Log deleted successfully' });
    } catch (error) {
        console.error('[AcademicController DeleteError]:', error);
        res.status(500).json({ message: 'Server error deleting log' });
    }
};

exports.updateAcademicLog = async (req, res) => {
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const body = req.body;

        console.log('[AcademicUpdate] START - ID:', id, 'User:', studentId);
        console.log('[AcademicUpdate] Received Body:', JSON.stringify(body, null, 2));

        let tableName = '';
        let realId = '';
        let updateFields = [];
        let params = [];

        // Prepare formatted date and time if provided
        let formattedDate = null;
        let formattedTime = null;
        const incomingDate = body.date || body.start_date || body.startDate;
        if (incomingDate) {
            if (incomingDate.includes('T')) {
                const parts = incomingDate.split('T');
                formattedDate = parts[0];
                formattedTime = parts[1];
            } else {
                formattedDate = incomingDate;
            }
        }

        // Determine activity type and normalize ID
        if (id.startsWith('L_')) {
            tableName = 'lecture_attend_logs';
            realId = id.replace('L_', '');
            updateFields.push('topic = ?');
            params.push(body.topic || body.diagnosis || '');
        } else if (id.startsWith('GL_')) {
            tableName = 'guest_lecture_logs';
            realId = id.replace('GL_', '');
            updateFields.push('topic = ?', 'guest_name = ?', 'guest_details = ?');
            params.push(body.topic || body.diagnosis || '', body.guestName || '', body.guestDetails || '');
        } else if (id.startsWith('TA_')) {
            tableName = 'teaching_activity_logs';
            realId = id.replace('TA_', '');
            updateFields.push('topic = ?', 'attended_by = ?');
            params.push(body.topic || body.diagnosis || '', body.attendedBy || '');
        } else if (id.startsWith('GD_')) {
            tableName = 'group_discussion_logs';
            realId = id.replace('GD_', '');
            updateFields.push('topic = ?', 'moderator_id = ?');
            params.push(body.topic || body.diagnosis || '', body.moderatorId ? parseInt(body.moderatorId) : null);
        } else if (id.startsWith('SEM_')) {
            tableName = 'seminar_logs';
            realId = id.replace('SEM_', '');
            updateFields.push('topic = ?', 'presented_attended = ?', 'moderator_id = ?');
            params.push(body.topic || body.diagnosis || '', body.presentedAttended || 'Attended', body.moderatorId ? parseInt(body.moderatorId) : null);
        } else if (id.startsWith('JC_')) {
            tableName = 'journal_club_logs';
            realId = id.replace('JC_', '');
            updateFields.push('topic = ?', 'presented_attended = ?', 'moderator_id = ?');
            params.push(body.topic || body.diagnosis || '', body.presentedAttended || 'Attended', body.moderatorId ? parseInt(body.moderatorId) : null);
        } else if (id.startsWith('CP_')) {
            tableName = 'case_presentation_logs';
            realId = id.replace('CP_', '');
            updateFields.push('patient_id = ?', 'diagnosis = ?', 'presented_attended = ?', 'moderator_id = ?');
            params.push(body.patientId || '', body.diagnosis || body.topic || '', body.presentedAttended || 'Attended', body.moderatorId ? parseInt(body.moderatorId) : null);
        } else if (id.startsWith('BCBR_')) {
            tableName = 'bcbr_logs';
            realId = id.replace('BCBR_', '');
            updateFields.push('topic = ?');
            params.push(body.topic || body.diagnosis || '');
            
            if (req.file) {
                console.log('[AcademicUpdate] New certificate detected:', req.file.filename);
                try {
                    const [oldRows] = await db.query('SELECT certificate_path FROM bcbr_logs WHERE id = ?', [realId]);
                    if (oldRows && oldRows[0]?.certificate_path) {
                        const oldPath = oldRows[0].certificate_path;
                        const fullPath = path.join(__dirname, '..', oldPath);
                        console.log('[AcademicUpdate] Attempting to delete old certificate:', fullPath);
                        if (fs.existsSync(fullPath)) {
                            fs.unlinkSync(fullPath);
                            console.log('[AcademicUpdate] Old certificate deleted successfully');
                        }
                    }
                } catch (fileErr) {
                    console.error('[AcademicUpdate] File Cleanup Error (non-fatal):', fileErr);
                }
                updateFields.push('certificate_path = ?');
                params.push(`/uploads/${req.file.filename}`);
            }
        } else if (id.startsWith('W_')) {
            tableName = 'workshop_logs';
            realId = id.replace('W_', '');
            updateFields.push('topic = ?', 'workshop_type = ?');
            params.push(body.topic || body.diagnosis || '', body.workshopType || '');
            
            if (req.file) {
                console.log('[AcademicUpdate] New Workshop certificate detected:', req.file.filename);
                try {
                    const [oldRows] = await db.query('SELECT certificate_path FROM workshop_logs WHERE id = ?', [realId]);
                    if (oldRows && oldRows[0]?.certificate_path) {
                        const oldPath = oldRows[0].certificate_path;
                        const fullPath = path.join(__dirname, '..', oldPath);
                        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
                    }
                } catch (fileErr) {
                    console.error('[AcademicUpdate] File Cleanup Error:', fileErr);
                }
                updateFields.push('certificate_path = ?');
                params.push(`/uploads/${req.file.filename}`);
            }
        } else if (id.startsWith('CME_')) {
            tableName = 'cme_logs';
            realId = id.replace('CME_', '');
            updateFields.push('topic = ?');
            params.push(body.topic || body.diagnosis || '');
        } else if (id.startsWith('DM_')) {
            tableName = 'departmental_meeting_logs';
            realId = id.replace('DM_', '');
            updateFields.push('topic = ?', 'meeting_type = ?', 'moderator_id = ?');
            params.push(body.topic || body.diagnosis || '', body.meetingType || '', body.moderatorId ? parseInt(body.moderatorId) : null);
        } else if (id.startsWith('AE_')) {
            tableName = 'aetcom_logs';
            realId = id.replace('AE_', '');
            updateFields.push('topic = ?', 'moderator_id = ?', 'status = ?');
            params.push(body.topic || body.diagnosis || '', body.moderatorId ? parseInt(body.moderatorId) : null, body.status || 'PENDING_FACULTY');
        }

        if (!tableName) {
            console.error('[AcademicUpdate] Error: Invalid Table Prefix for ID:', id);
            return res.status(400).json({ message: 'Invalid log ID format' });
        }

        // Add date and time fields to update for applicable log types
        if (formattedDate) {
            updateFields.push('date = ?');
            params.push(formattedDate);
        }
        if (formattedTime) {
            updateFields.push('time = ?');
            params.push(formattedTime);
        }

        const [oldLog] = await db.query(`SELECT status FROM ${tableName} WHERE id = ?`, [realId]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        if (oldStatus === 'REJECTED') {
            updateFields.push('status = ?');
            params.push('PENDING_FACULTY');
        }

        console.log('[AcademicUpdate] Executing Query on table:', tableName);
        console.log('[AcademicUpdate] Params:', params);

        params.push(realId, studentId);
        const [result] = await db.query(
            `UPDATE ${tableName} SET ${updateFields.join(', ')} WHERE id = ? AND student_id = ?`,
            params
        );

        if (result.affectedRows === 0) {
            console.warn('[AcademicUpdate] No rows updated. ID mismatch or unauthorized.');
            return res.status(404).json({ message: 'Log not found or unauthorized' });
        }

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, id, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, id, false);
        }

        if (body.moderatorId && body.moderatorId !== 'OTHERS') {
            await notificationController.notifyModeratorAssignment(studentId, body.moderatorId, body.topic || body.diagnosis || 'Log Entry');
        }

        console.log('[AcademicUpdate] SUCCESS');
        res.json({ message: 'Log updated successfully' });
    } catch (error) {
        console.error('[AcademicUpdate] FATAL ERROR:', error);
        res.status(500).json({ message: 'Server error updating log' });
    }
};

exports.createWorkshopLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { activityId, date, workshopType, workshopDetails } = req.body;
        const certificate_path = req.file ? `/uploads/${req.file.filename}` : null;

        const [result] = await db.query(
            `INSERT INTO workshop_logs (student_id, activity_id, date, time, workshop_type, topic, certificate_path) 
             VALUES (?, ?, ?, CURTIME(), ?, ?, ?)`,
            [studentId, activityId, date, workshopType, workshopDetails, certificate_path]
        );

        const logId = `W_${result.insertId}`;
        await notificationController.notifyLogSubmission(studentId, logId, false);

        res.status(201).json({ message: 'Workshop log created successfully', id: result.insertId });
    } catch (error) {
        console.error('[AcademicController CreateWorkshopError]:', error);
        res.status(500).json({ message: 'Server error creating workshop log' });
    }
};

exports.createDepartmentalMeetingLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, title, activityId, meetingType, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        let logDateOnly = date;
        let logTime = req.body.time || '00:00';
        if (date && date.includes('T')) [logDateOnly, logTime] = date.split('T');

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO departmental_meeting_logs (student_id, activity_id, date, time, topic, meeting_type, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId || null, logDateOnly, logTime, topic || title, meetingType || '', finalModeratorId || null, 'PENDING_FACULTY']
        );

        const logId = `DM_${result.insertId}`;

        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || title);
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Departmental Meeting log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[AcademicController CreateDMError]:', error);
        res.status(error.message.includes('not found') || error.message.includes('email') ? 400 : 500).json({ message: error.message });
    } finally {
        if (conn) conn.release();
    }
};
