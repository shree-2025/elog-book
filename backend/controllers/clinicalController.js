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
    }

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
                        <p>Student <strong>${studentName}</strong> has added you as a moderator for their <strong>Clinical Logbook</strong> entries.</p>
                        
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
                        © ${new Date().getFullYear()} eLogbook System • Professional Education Management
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

    return finalUserId;
};

exports.createRotationLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { startDate, endDate, rotationDepartment, activityId, sectionId, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ message: 'End date cannot be earlier than start date' });
        }

        const initialStatus = 'PENDING_FACULTY';

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO rotation_posting_logs (student_id, activity_id, section_id, start_date, end_date, rotation_department, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, startDate, endDate, rotationDepartment, finalModeratorId || null, initialStatus]
        );

        const logId = `ROT_${result.insertId}`;
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, rotationDepartment || 'Rotation Posting');
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Rotation log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController CreateRotationError]:', error);
        res.status(500).json({ message: error.message || 'Server error creating rotation log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.getRotationLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(
            `SELECT r.*, u.name as moderator_name, r.faculty_remarks 
             FROM rotation_posting_logs r
             LEFT JOIN users u ON r.moderator_id = u.id
             WHERE r.student_id = ? 
             ORDER BY r.start_date DESC`,
            [studentId]
        );
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetRotationLogsError]:', error);
        res.status(500).json({ message: 'Server error fetching rotation logs' });
    }
};

exports.updateRotationLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { id } = req.params;
        const { startDate, endDate, rotationDepartment, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ message: 'End date cannot be earlier than start date' });
        }

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [oldLog] = await conn.query('SELECT status FROM rotation_posting_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE rotation_posting_logs SET start_date = ?, end_date = ?, rotation_department = ?, moderator_id = ?';
        let updateParams = [startDate, endDate, rotationDepartment, finalModeratorId || null];
        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }
        updateQuery += ' WHERE id = ?';
        updateParams.push(id);

        await conn.query(updateQuery, updateParams);

        await conn.commit();

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `ROT_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `ROT_${id}`, false);
        }
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, rotationDepartment || 'Rotation Posting');
        }

        res.json({ message: 'Rotation log updated successfully' });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController UpdateRotationError]:', error);
        res.status(500).json({ message: error.message || 'Server error updating rotation log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.deleteRotationLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM rotation_posting_logs WHERE id = ?', [id]);
        res.json({ message: 'Rotation log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteRotationError]:', error);
        res.status(500).json({ message: 'Server error deleting rotation log' });
    }
};

// DRP Methods
exports.createDrpLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { startDate, endDate, hospitalName, activityId, sectionId, status } = req.body;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ message: 'End date cannot be earlier than start date' });
        }
        const logStatus = status || 'PENDING_FACULTY';
        const evidenceUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const [result] = await db.query(
            'INSERT INTO drp_logs (student_id, activity_id, section_id, start_date, end_date, hospital_name, evidence_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, startDate, endDate, hospitalName, evidenceUrl, logStatus]
        );

        const logId = `DRP_${result.insertId}`;
        await notificationController.notifyLogSubmission(studentId, logId, false);

        res.status(201).json({ message: 'DRP log created successfully', logId });
    } catch (error) {
        console.error('[ClinicalController CreateDrpError]:', error);
        res.status(500).json({ message: 'Server error creating DRP log' });
    }
};

exports.getDrpLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(`
            SELECT l.*, l.faculty_remarks 
            FROM drp_logs l 
            WHERE l.student_id = ?
            ORDER BY l.start_date DESC
        `, [studentId]);
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetDrpLogsError]:', error);
        res.status(500).json({ message: 'Server error fetching DRP logs' });
    }
};

exports.updateDrpLog = async (req, res) => {
    try {
        const { id } = req.params;
        const { startDate, endDate, hospitalName } = req.body;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ message: 'End date cannot be earlier than start date' });
        }
        const [oldLog] = await db.query('SELECT status FROM drp_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE drp_logs SET start_date = ?, end_date = ?, hospital_name = ?';
        let params = [startDate, endDate, hospitalName];

        if (req.file) {
            updateQuery += ', evidence_url = ?';
            params.push(`/uploads/${req.file.filename}`);
        }

        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }

        updateQuery += ' WHERE id = ?';
        params.push(id);

        await db.query(updateQuery, params);

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `DRP_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `DRP_${id}`, false);
        }

        res.json({ message: 'DRP log updated successfully' });
    } catch (error) {
        console.error('[ClinicalController UpdateDrpError]:', error);
        res.status(500).json({ message: 'Server error updating DRP log' });
    }
};

exports.deleteDrpLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM drp_logs WHERE id = ?', [id]);
        res.json({ message: 'DRP log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteDrpError]:', error);
        res.status(500).json({ message: 'Server error deleting DRP log' });
    }
};

// Clinical Activity Methods
exports.createClinicalActivityLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, patientName, ageGender, procedureInvestigation, clinicalRole, remarks, moderatorId, activityId, sectionId, otherModeratorName, otherModeratorEmail, status } = req.body;
        const logStatus = status || 'PENDING_FACULTY';

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO clinical_activity_logs (student_id, activity_id, section_id, date, patient_name, patient_age_gender, procedure_investigation, role, remarks, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, date, patientName, ageGender, procedureInvestigation, clinicalRole, remarks, finalModeratorId || null, logStatus]
        );

        const logId = `CA_${result.insertId}`;
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, patientName || 'Clinical Activity');
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Clinical Activity log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController CreateClinicalActivityError]:', error);
        res.status(500).json({ message: error.message || 'Server error creating Clinical Activity log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.getClinicalActivityLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(
            `SELECT ca.*, u.name as moderator_name, ca.faculty_remarks 
             FROM clinical_activity_logs ca
             LEFT JOIN users u ON ca.moderator_id = u.id
             WHERE ca.student_id = ? 
             ORDER BY ca.date DESC`,
            [studentId]
        );
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetClinicalActivityLogsError]:', error);
        res.status(500).json({ message: 'Server error fetching Clinical Activity logs' });
    }
};

exports.updateClinicalActivityLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { id } = req.params;
        const { date, patientName, ageGender, procedureInvestigation, clinicalRole, remarks, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [oldLog] = await conn.query('SELECT status FROM clinical_activity_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE clinical_activity_logs SET date = ?, patient_name = ?, patient_age_gender = ?, procedure_investigation = ?, role = ?, remarks = ?, moderator_id = ?';
        let updateParams = [date, patientName, ageGender, procedureInvestigation, clinicalRole, remarks, finalModeratorId || null];
        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }
        updateQuery += ' WHERE id = ?';
        updateParams.push(id);

        await conn.query(updateQuery, updateParams);

        await conn.commit();

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `CA_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `CA_${id}`, false);
        }
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, patientName || 'Clinical Activity');
        }

        res.json({ message: 'Clinical Activity log updated successfully' });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController UpdateClinicalActivityError]:', error);
        res.status(500).json({ message: error.message || 'Server error updating Clinical Activity log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.deleteClinicalActivityLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM clinical_activity_logs WHERE id = ?', [id]);
        res.json({ message: 'Clinical Activity log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteClinicalActivityError]:', error);
        res.status(500).json({ message: 'Server error deleting Clinical Activity log' });
    }
};

// Lab Activity Methods
exports.createLabActivityLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, moderatorId, activityId, sectionId, otherModeratorName, otherModeratorEmail, status } = req.body;
        const logStatus = status || 'PENDING_FACULTY';

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO lab_activity_logs (student_id, activity_id, section_id, date, topic, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, date, topic, finalModeratorId || null, logStatus]
        );

        const logId = `LAB_${result.insertId}`;
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Lab Activity');
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Lab Activity log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController CreateLabActivityError]:', error);
        res.status(500).json({ message: error.message || 'Server error creating Lab Activity log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.getLabActivityLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(
            `SELECT la.*, u.name as moderator_name, la.faculty_remarks 
             FROM lab_activity_logs la
             LEFT JOIN users u ON la.moderator_id = u.id
             WHERE la.student_id = ? 
             ORDER BY la.date DESC`,
            [studentId]
        );
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetLabActivityLogsError]:', error);
        res.status(500).json({ message: 'Server error fetching Lab Activity logs' });
    }
};

exports.updateLabActivityLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { id } = req.params;
        const { date, topic, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [oldLog] = await conn.query('SELECT status FROM lab_activity_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE lab_activity_logs SET date = ?, topic = ?, moderator_id = ?';
        let updateParams = [date, topic, finalModeratorId || null];
        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }
        updateQuery += ' WHERE id = ?';
        updateParams.push(id);

        await conn.query(updateQuery, updateParams);

        await conn.commit();

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `LAB_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `LAB_${id}`, false);
        }
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Lab Activity');
        }

        res.json({ message: 'Lab Activity log updated successfully' });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController UpdateLabActivityError]:', error);
        res.status(500).json({ message: error.message || 'Server error updating Lab Activity log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.deleteLabActivityLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM lab_activity_logs WHERE id = ?', [id]);
        res.json({ message: 'Lab Activity log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteLabActivityError]:', error);
        res.status(500).json({ message: 'Server error deleting Lab Activity log' });
    }
};

// Field Work Methods
exports.createFieldWorkLog = async (req, res) => {
    let conn;
    try {
        const studentId = req.user.id;
        const { date, topic, caseDescription, moderatorId, activityId, sectionId, otherModeratorName, otherModeratorEmail, status } = req.body;
        const logStatus = status || 'PENDING_FACULTY';

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [result] = await conn.query(
            'INSERT INTO field_work_logs (student_id, activity_id, section_id, date, topic, case_description, moderator_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, date, topic, caseDescription, finalModeratorId || null, logStatus]
        );

        const logId = `FW_${result.insertId}`;
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Field Work');
        }
        await notificationController.notifyLogSubmission(studentId, logId, false);

        await conn.commit();
        res.status(201).json({ message: 'Field Work log created successfully', logId });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController CreateFieldWorkError]:', error);
        res.status(500).json({ message: error.message || 'Server error creating Field Work log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.getFieldWorkLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(`
            SELECT l.*, u.name as moderator_name, l.faculty_remarks 
            FROM field_work_logs l 
            LEFT JOIN users u ON l.moderator_id = u.id 
            WHERE l.student_id = ?
            ORDER BY l.date DESC
        `, [studentId]);
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetFieldWorkError]:', error);
        res.status(500).json({ message: 'Server error fetching Field Work logs' });
    }
};

exports.updateFieldWorkLog = async (req, res) => {
    let conn;
    try {
        const { id } = req.params;
        const studentId = req.user.id;
        const { date, topic, caseDescription, moderatorId, otherModeratorName, otherModeratorEmail } = req.body;

        conn = await db.getConnection();
        await conn.beginTransaction();

        const finalModeratorId = await ensureModerator(conn, req, { moderatorId, otherModeratorName, otherModeratorEmail, studentId });

        const [oldLog] = await conn.query('SELECT status FROM field_work_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE field_work_logs SET date = ?, topic = ?, case_description = ?, moderator_id = ?';
        let updateParams = [date, topic, caseDescription, finalModeratorId || null];
        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }
        updateQuery += ' WHERE id = ?';
        updateParams.push(id);

        await conn.query(updateQuery, updateParams);

        await conn.commit();

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `FW_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `FW_${id}`, false);
        }
        if (finalModeratorId) {
            await notificationController.notifyModeratorAssignment(studentId, finalModeratorId, topic || 'Field Work');
        }

        res.json({ message: 'Field Work log updated successfully' });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error('[ClinicalController UpdateFieldWorkError]:', error);
        res.status(500).json({ message: error.message || 'Server error updating Field Work log' });
    } finally {
        if (conn) conn.release();
    }
};

exports.deleteFieldWorkLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM field_work_logs WHERE id = ?', [id]);
        res.json({ message: 'Field Work log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteFieldWorkError]:', error);
        res.status(500).json({ message: 'Server error deleting Field Work log' });
    }
};

// Health Camp Methods
exports.createHealthCampLog = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, duration, title, description, location, activityId, sectionId, status } = req.body;
        const logStatus = status || 'PENDING_FACULTY';

        const [result] = await db.query(
            'INSERT INTO health_camp_logs (student_id, activity_id, section_id, date, duration, title, description, location, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId, activityId, sectionId, date, duration, title, description, location, logStatus]
        );

        const logId = `HC_${result.insertId}`;
        await notificationController.notifyLogSubmission(studentId, logId, false);

        res.status(201).json({ message: 'Health Camp log created successfully', logId });
    } catch (error) {
        console.error('[ClinicalController CreateHealthCampError]:', error);
        res.status(500).json({ message: 'Server error creating Health Camp log' });
    }
};

exports.getHealthCampLogs = async (req, res) => {
    try {
        const studentId = req.user.id;
        const [logs] = await db.query(`
            SELECT l.*, u.name as moderator_name, l.faculty_remarks 
            FROM health_camp_logs l 
            LEFT JOIN users u ON l.student_id = u.id 
            WHERE l.student_id = ?
            ORDER BY l.date DESC
        `, [studentId]);
        res.json(logs);
    } catch (error) {
        console.error('[ClinicalController GetHealthCampError]:', error);
        res.status(500).json({ message: 'Server error fetching Health Camp logs' });
    }
};

exports.updateHealthCampLog = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, duration, title, description, location } = req.body;

        const [oldLog] = await db.query('SELECT status FROM health_camp_logs WHERE id = ?', [id]);
        const oldStatus = oldLog.length ? oldLog[0].status : null;

        let updateQuery = 'UPDATE health_camp_logs SET date = ?, duration = ?, title = ?, description = ?, location = ?';
        let updateParams = [date, duration, title, description, location];
        if (oldStatus === 'REJECTED') {
            updateQuery += ', status = "PENDING_FACULTY"';
        }
        updateQuery += ' WHERE id = ?';
        updateParams.push(id);

        await db.query(updateQuery, updateParams);

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, `HC_${id}`, true);
        } else if (oldStatus === 'DRAFT') {
            await notificationController.notifyLogSubmission(studentId, `HC_${id}`, false);
        }

        res.json({ message: 'Health Camp log updated successfully' });
    } catch (error) {
        console.error('[ClinicalController UpdateHealthCampError]:', error);
        res.status(500).json({ message: 'Server error updating Health Camp log' });
    }
};

exports.deleteHealthCampLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM health_camp_logs WHERE id = ?', [id]);
        res.json({ message: 'Health Camp log deleted successfully' });
    } catch (error) {
        console.error('[ClinicalController DeleteHealthCampError]:', error);
        res.status(500).json({ message: 'Server error deleting Health Camp log' });
    }
};
