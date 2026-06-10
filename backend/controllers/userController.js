const db = require('../db');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const fs = require('fs');
const csv = require('csv-parser');
const crypto = require('crypto');
const { syncStudentProfile } = require('../utils/userUtils');
const notificationController = require('./notificationController');

// Add process-level error handling for bulk upload
process.on('uncaughtException', (error) => {
    console.error('[UserManagement] UNCAUGHT EXCEPTION:', error);
    console.error('[UserManagement] Stack:', error.stack);
    // Don't exit the process, just log the error
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('[UserManagement] UNHANDLED REJECTION at:', promise, 'reason:', reason);
});

const HIERARCHY = {
    'ADMIN': ['HOD', 'FACULTY', 'TUTOR', 'STUDENT', 'NON_TEACHING'],
    'HOD': ['FACULTY', 'TUTOR', 'STUDENT', 'NON_TEACHING'],
    'FACULTY': ['STUDENT'],
    'TUTOR': ['STUDENT'],
    'STUDENT': []
};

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

const sendCredentialEmail = async ({ to, name, role, password }) => {
    const transporter = getEmailTransporter();
    if (!transporter) {
        console.warn('[UserManagement] SMTP config missing, skipping credential email for', to);
        return;
    }

    const loginUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: 'Your eLogbook Account Credentials',
        html: `
            <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                <div style="background: #0ea5e9; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">eLogbook</h1>
                </div>
                <div style="padding: 32px; background: white;">
                    <h2 style="color: #0f172a; margin-top: 0;">Welcome to eLogbook</h2>
                    <p>Hello <strong>${name}</strong>,</p>
                    <p>Your account has been successfully created with the role: <strong>${role}</strong>.</p>
                    
                    <p>Please use the following credentials to access your dashboard:</p>
                    
                    <div style="background: #f8fafc; padding: 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #e2e8f0;">
                        <p style="margin: 0 0 12px 0; font-size: 14px; color: #64748b; text-transform: uppercase; tracking-wider; font-weight: bold;">Login Credentials</p>
                        <p style="margin: 8px 0;"><strong>Email:</strong> ${to}</p>
                        <p style="margin: 8px 0;"><strong>Password:</strong> <span style="font-family: monospace; background: #e0f2fe; padding: 4px 8px; border-radius: 4px; color: #0369a1; font-weight: bold; font-size: 16px;">${password}</span></p>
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

    await transporter.sendMail(mailOptions);
};

exports.createUser = async (req, res) => {
    const creatorRole = req.user.role;
    let { name, email, role, department, mentorId, batch, designation, student_id } = req.body;

    // Auto-assign Faculty/HOD as mentor if they create a student and mentorId is missing
    if (String(role || '').toUpperCase() === 'STUDENT' && !mentorId) {
        if (['FACULTY', 'HOD', 'COORDINATOR'].includes(creatorRole)) {
            mentorId = req.user.id;
        }
    }

    // 1. Check Hierarchy
    if (!HIERARCHY[creatorRole].includes(role)) {
        return res.status(403).json({ message: `Access Denied: ${creatorRole} cannot create ${role}` });
    }

    const VALID_DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'Tutor', 'Senior Resident', 'Junior Resident'];
    if (['FACULTY', 'HOD'].includes(String(role).toUpperCase()) && designation && !VALID_DESIGNATIONS.includes(designation)) {
        return res.status(400).json({ message: `Invalid designation. Must be one of ${VALID_DESIGNATIONS.join(', ')}` });
    }

    try {
        // 3. Generate Random 8-character Password
        const defaultPassword = crypto.randomBytes(4).toString('hex');
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        const organizationId = req.user.organizationId || 1;

        const [userResult] = await db.query(
            'INSERT INTO users (organization_id, name, email, password, role, is_password_changed, status, created_at) VALUES (?, ?, ?, ?, ?, FALSE, "ACTIVE", NOW())',
            [organizationId, name, email, hashedPassword, role]
        );

        const userId = userResult.insertId;

        // Notify user about their credentials (BLOCKING CALL)
        // We await this to ensure the email is actually sent before proceeding
        const transporter = getEmailTransporter();
        if (transporter) {
            console.log(`[EmailDebug] Sending credentials to ${role}: ${email}`);
            await sendCredentialEmail({ to: email, name, role, password: defaultPassword });
            console.log(`[EmailDebug] Email sent successfully to ${email}`);
        } else {
            console.warn('[EmailDebug] Transporter missing, check .env');
        }

        // If this is a STUDENT, also create/sync a student-profile row.
        const normalizedRole = String(role || '').toUpperCase();
        
        let deptId = null;
        if (department) {
            const [deptRows] = await db.query('SELECT id FROM departments WHERE name = ?', [department]);
            if (deptRows.length) deptId = deptRows[0].id;
        }

        // If this is a STUDENT, also create/sync a student-profile row.
        if (normalizedRole === 'STUDENT') {
            await syncStudentProfile(userId, organizationId, {
                batch,
                facultyId: mentorId ? Number(mentorId) : null,
                departmentId: deptId,
                student_id: student_id || null
            });
        }

        // If this is a FACULTY, NON_TEACHING, or HOD, also create faculty record
        if (['FACULTY', 'NON_TEACHING', 'HOD'].includes(normalizedRole)) {
            if (!deptId) {
                const creatorDeptQuery = creatorRole === 'HOD' 
                    ? 'SELECT id FROM departments WHERE hod_id = ?' 
                    : 'SELECT department_id as id FROM faculty WHERE user_id = ?';
                const [creatorDept] = await db.query(creatorDeptQuery, [req.user.id]);
                if (creatorDept.length) deptId = creatorDept[0].id;
            }

            if (deptId) {
                const [adminRows] = await db.query('SELECT id FROM users WHERE organization_id = ? AND role IN ("ADMIN", "PRINCIPAL") LIMIT 1', [organizationId]);
                const adminId = adminRows.length ? adminRows[0].id : req.user.id;

                await db.query(
                    'INSERT INTO faculty (organization_id, admin_id, department_id, user_id, designation) VALUES (?, ?, ?, ?, ?)',
                    [organizationId, adminId, deptId, userId, designation || (normalizedRole === 'NON_TEACHING' ? 'Non-Teaching' : null)]
                );

                if (normalizedRole === 'HOD') {
                    await db.query('UPDATE departments SET hod_id = ? WHERE id = ?', [userId, deptId]);
                    await db.query(
                        'INSERT INTO hod (organization_id, department_id, user_id, name, email) VALUES (?, ?, ?, ?, ?)',
                        [organizationId, deptId, userId, name, email]
                    );
                }
            }
        }

        await notificationController.createNotification(userId, 'INFO', `Welcome to eLogbook, ${name}! Your account as ${role} has been created.`, organizationId);

        res.status(201).json({ message: 'User created successfully', defaultPassword });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getUsers = async (req, res) => {
    const user = req.user;
    const { page, limit, roles, excludeRoles, search, department, batch, status } = req.query;

    let selectFields = `
            u.id, u.name, u.email, u.role, u.status, u.is_password_changed, u.created_at,
            CASE 
                WHEN u.role = 'HOD' THEN d.name
                WHEN u.role = 'FACULTY' THEN d.name
                WHEN u.role = 'NON_TEACHING' THEN d.name
                WHEN u.role = 'STUDENT' THEN d.name
                ELSE NULL
            END as department,
            f.designation as designation,
            (SELECT b.name FROM students s JOIN batches b ON s.batch = b.id WHERE s.user_id = u.id LIMIT 1) as batch,
            (SELECT batch FROM students WHERE user_id = u.id LIMIT 1) as batch_id,
            (SELECT faculty_id FROM students WHERE user_id = u.id LIMIT 1) as faculty_id,
            (SELECT co_guide_id FROM students WHERE user_id = u.id LIMIT 1) as co_guide_id,
            (SELECT co_guide_id_2 FROM students WHERE user_id = u.id LIMIT 1) as co_guide_id_2,
            (SELECT co_guide_id_3 FROM students WHERE user_id = u.id LIMIT 1) as co_guide_id_3,
            (SELECT name FROM users WHERE id = (SELECT faculty_id FROM students WHERE user_id = u.id LIMIT 1)) as guide_name,
            cg1.name as co_guide_name,
            cg1.name as co_guide1_name,
            cg2.name as co_guide_name_2,
            cg2.name as co_guide2_name,
            cg3.name as co_guide_name_3,
            cg3.name as co_guide3_name
    `;

    let queryFrom = `
        FROM users u
        LEFT JOIN faculty f ON u.id = f.user_id AND u.role IN ('FACULTY', 'HOD', 'NON_TEACHING')
        LEFT JOIN departments d ON 
            d.id = CASE 
                WHEN u.role = 'HOD' THEN COALESCE((SELECT id FROM departments WHERE hod_id = u.id LIMIT 1), f.department_id)
                WHEN u.role IN ('FACULTY', 'NON_TEACHING') THEN f.department_id
                WHEN u.role = 'STUDENT' THEN (SELECT department_id FROM students WHERE user_id = u.id LIMIT 1)
                ELSE NULL
            END
        LEFT JOIN students s ON u.id = s.user_id
        LEFT JOIN users cg1 ON s.co_guide_id = cg1.id
        LEFT JOIN users cg2 ON s.co_guide_id_2 = cg2.id
        LEFT JOIN users cg3 ON s.co_guide_id_3 = cg3.id
    `;

    let whereClauses = [];
    let params = [];

    // RBAC Logic (Strict Filtering)
    if (user.role === 'ADMIN') {
        // Admin manages HODs, Faculty, Tutors, Non-Teaching, and Students in their organization
        whereClauses.push('u.role IN ("HOD", "FACULTY", "TUTOR", "STUDENT", "NON_TEACHING")');
        whereClauses.push('u.organization_id = ?');
        params.push(user.organizationId);
    } else if (user.role === 'HOD') {
        // HOD manages Faculty, Tutors, and Students in their department
        const [hodDept] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [user.id]);
        if (hodDept.length) {
            whereClauses.push('(u.role IN ("FACULTY", "TUTOR", "NON_TEACHING") AND (SELECT department_id FROM faculty WHERE user_id = u.id) = ?) OR (u.role = "STUDENT" AND (SELECT department_id FROM students WHERE user_id = u.id) = ?)');
            params.push(hodDept[0].id, hodDept[0].id);
        } else {
            whereClauses.push('1 = 0'); // No department, no users
        }
    } else if (user.role === 'FACULTY') {
        // Faculty manages Students they mentor
        whereClauses.push('u.role = "STUDENT" AND (SELECT faculty_id FROM students WHERE user_id = u.id) = (SELECT id FROM faculty WHERE user_id = ?)');
        params.push(user.id);
    } else if (user.role === 'STUDENT') {
        return res.status(403).json({ message: 'Access Denied' });
    } else {
        // UNKNOWN ROLE - Fail Closed
        console.warn(`WARN: Unknown role ${user.role} for user ${user.id}. Access denied.`);
        return res.json([]);
    }

    if (roles) {
        const roleList = roles.split(',');
        whereClauses.push(`u.role IN (${roleList.map(() => '?').join(',')})`);
        params.push(...roleList);
    }

    if (excludeRoles) {
        const exclList = excludeRoles.split(',');
        whereClauses.push(`u.role NOT IN (${exclList.map(() => '?').join(',')})`);
        params.push(...exclList);
    }

    if (search) {
        whereClauses.push('(u.name LIKE ? OR u.email LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
    }

    if (department && department !== 'all') {
        whereClauses.push('d.name = ?');
        params.push(department);
    }

    if (batch && batch !== 'all') {
        whereClauses.push('(SELECT b.name FROM students s JOIN batches b ON s.batch = b.id WHERE s.user_id = u.id LIMIT 1) = ?');
        params.push(batch);
    }

    if (status && status !== 'all') {
        whereClauses.push('u.status = ?');
        params.push(status);
    }

    whereClauses.push('u.status != "DELETED"');

    const whereSql = ' WHERE ' + whereClauses.join(' AND ');

    try {
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10) || 10;

        if (!isNaN(pageNum) && pageNum > 0) {
            const countQuery = `SELECT COUNT(DISTINCT u.id) as total ${queryFrom} ${whereSql}`;
            const [countResult] = await db.query(countQuery, params);
            const total = countResult[0].total;

            const offset = (pageNum - 1) * limitNum;
            const selectQuery = `SELECT ${selectFields} ${queryFrom} ${whereSql} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;
            const [users] = await db.query(selectQuery, [...params, limitNum, offset]);

            res.json({ data: users, total });
        } else {
            const selectQuery = `SELECT ${selectFields} ${queryFrom} ${whereSql} ORDER BY u.created_at DESC`;
            const [users] = await db.query(selectQuery, params);
            res.json(users);
        }
    } catch (error) {
        console.error('getUsers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, email, role, status, mentorId, guideId, coGuideId, coGuideId2, coGuideId3, academicYear, batch, designation, departmentId } = req.body;
    const editorRole = req.user.role;

    // Only authorized roles can edit users
    if (!['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE', 'HOD', 'FACULTY', 'TUTOR'].includes(editorRole)) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    // specific role-based restrictions
    if (['HOD', 'FACULTY'].includes(editorRole)) {
        // Fetch target user's role first
        const [target] = await db.query('SELECT role FROM users WHERE id = ?', [id]);
        if (!target.length) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get target user's department based on their role
        let targetDeptQuery;
        if (target[0]?.role === 'FACULTY' || target[0]?.role === 'HOD' || target[0]?.role === 'NON_TEACHING') {
            targetDeptQuery = 'SELECT department_id FROM faculty WHERE user_id = ?';
        } else if (target[0]?.role === 'STUDENT') {
            targetDeptQuery = 'SELECT department_id FROM students WHERE user_id = ?';
        } else {
            targetDeptQuery = 'SELECT id as department_id FROM departments WHERE hod_id = ?';
        }
        const [targetDept] = await db.query(targetDeptQuery, [id]);

        // Get editor's department
        let editorDeptQuery;
        if (editorRole === 'HOD') {
            editorDeptQuery = 'SELECT id as department_id FROM departments WHERE hod_id = ?';
        } else if (editorRole === 'FACULTY') {
            editorDeptQuery = 'SELECT department_id FROM faculty WHERE user_id = ?';
        }
        const [editorDept] = await db.query(editorDeptQuery, [req.user.id]);

        if (editorRole === 'HOD' && !['FACULTY', 'STUDENT', 'NON_TEACHING'].includes(target[0].role)) {
            return res.status(403).json({ message: 'HOD can only edit faculty, students and non-teaching staff' });
        }
        if (editorRole === 'FACULTY' && target[0].role !== 'STUDENT') {
            return res.status(403).json({ message: 'Faculty can only edit students' });
        }
        if (!editorDept.length || !targetDept.length || targetDept[0].department_id !== editorDept[0].department_id) {
            return res.status(403).json({ message: `${editorRole} can only edit users in their department` });
        }
    }

    // Role change hierarchy check
    if (role && !HIERARCHY[editorRole]?.includes(role)) {
        return res.status(403).json({ message: `${editorRole} cannot assign role ${role}` });
    }

    const VALID_DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'Tutor', 'Senior Resident', 'Junior Resident'];
    if (designation && !VALID_DESIGNATIONS.includes(designation)) {
        return res.status(400).json({ message: `Invalid designation. Must be one of ${VALID_DESIGNATIONS.join(', ')}` });
    }

    try {
        // Fetch existing user data
        const [existingUsers] = await db.query('SELECT role FROM users WHERE id = ?', [id]);
        if (!existingUsers.length) {
            return res.status(404).json({ message: 'User not found' });
        }
        const currentRole = existingUsers[0].role;

        const updates = [];
        const params = [];
        if (name) { updates.push('name = ?'); params.push(name); }
        if (email) { updates.push('email = ?'); params.push(email); }
        if (role) { updates.push('role = ?'); params.push(role); }
        if (status) { updates.push('status = ?'); params.push(status); }

        if (updates.length > 0) {
            params.push(id);
            await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
        }

        // Update designation in faculty table if provided
        if (designation !== undefined) {
            const [facultyRows] = await db.query('SELECT id FROM faculty WHERE user_id = ?', [id]);
            if (facultyRows.length > 0) {
                await db.query('UPDATE faculty SET designation = ? WHERE user_id = ?', [designation || null, id]);
            }
        }

        // Update department if provided
        if (departmentId !== undefined) {
            if (['FACULTY', 'HOD', 'NON_TEACHING'].includes(currentRole)) {
                await db.query('UPDATE faculty SET department_id = ? WHERE user_id = ?', [departmentId || null, id]);
            } else if (currentRole === 'STUDENT') {
                await db.query('UPDATE students SET department_id = ? WHERE user_id = ?', [departmentId || null, id]);
            }
        }

        // If user is STUDENT, sync student-profile with relevant fields if provided
        if ((role === 'STUDENT') || (currentRole === 'STUDENT' && !role)) {
            const orgIdForStudent = req.user.organizationId || 1;
            const fid = guideId || mentorId;
            const studentDetails = { batch };
            if (fid !== undefined) studentDetails.facultyId = fid ? Number(fid) : null;
            if (coGuideId !== undefined) studentDetails.coGuideId = coGuideId ? Number(coGuideId) : null;
            if (coGuideId2 !== undefined) studentDetails.coGuideId2 = coGuideId2 ? Number(coGuideId2) : null;
            if (coGuideId3 !== undefined) studentDetails.coGuideId3 = coGuideId3 ? Number(coGuideId3) : null;

            await syncStudentProfile(id, orgIdForStudent, studentDetails);
        }

        // Sync students table if mentorId / guideId / coGuideId changed
        if (mentorId !== undefined || guideId !== undefined || coGuideId !== undefined || coGuideId2 !== undefined || coGuideId3 !== undefined) {
            try {
                const [studentRows] = await db.query('SELECT user_id FROM students WHERE user_id = ?', [id]);
                if (studentRows.length) {
                    const updateFields = [];
                    const updateParams = [];
                    if (mentorId !== undefined || guideId !== undefined) {
                        updateFields.push('faculty_id = ?');
                        updateParams.push(guideId || mentorId || null);
                    }
                    if (coGuideId !== undefined) {
                        updateFields.push('co_guide_id = ?');
                        updateParams.push(coGuideId || null);
                    }
                    if (coGuideId2 !== undefined) {
                        updateFields.push('co_guide_id_2 = ?');
                        updateParams.push(coGuideId2 || null);
                    }
                    if (coGuideId3 !== undefined) {
                        updateFields.push('co_guide_id_3 = ?');
                        updateParams.push(coGuideId3 || null);
                    }

                    if (updateFields.length > 0) {
                        updateParams.push(id);
                        await db.query(`UPDATE students SET ${updateFields.join(', ')} WHERE user_id = ?`, updateParams);

                        // NOTIFICATIONS for assignment change
                        try {
                            const newFacultyId = guideId || mentorId;
                            if (newFacultyId) {
                                // 1. Notify Student
                                const [facName] = await db.query('SELECT name FROM users WHERE id = ?', [newFacultyId]);
                                if (facName.length) {
                                    await notificationController.createNotification(id, 'INFO', `Faculty ${facName[0].name} has been assigned as your mentor/guide.`, req.user.organizationId || 1);
                                }
                                // 2. Notify Faculty
                                const [stuName] = await db.query('SELECT name FROM users WHERE id = ?', [id]);
                                if (stuName.length) {
                                    await notificationController.createNotification(newFacultyId, 'INFO', `Student ${stuName[0].name} has been assigned to you for mentorship.`, req.user.organizationId || 1);
                                }
                            }
                            
                            // Batch Notification for Co-Guides
                            const coGuides = [
                                { id: coGuideId, label: 'Co-Guide 1' },
                                { id: coGuideId2, label: 'Co-Guide 2' },
                                { id: coGuideId3, label: 'Co-Guide 3' }
                            ];

                            for (const cg of coGuides) {
                                if (cg.id) {
                                    const [cgName] = await db.query('SELECT name FROM users WHERE id = ?', [cg.id]);
                                    if (cgName.length) {
                                        await notificationController.createNotification(id, 'INFO', `Faculty ${cgName[0].name} has been assigned as your ${cg.label}.`, req.user.organizationId || 1);
                                        await notificationController.createNotification(cg.id, 'INFO', `You have been assigned as ${cg.label} for student.`, req.user.organizationId || 1);
                                    }
                                }
                            }
                        } catch (notifyErr) {
                            console.error('Assignment notification failed:', notifyErr);
                        }
                    }
                }
            } catch (deptError) {
                console.error('Failed to sync student mentor on update:', deptError.message);
            }
        }

        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('updateUser error', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    const editorRole = req.user.role;

    if (!['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE', 'HOD', 'FACULTY', 'TUTOR'].includes(editorRole)) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    const hardDelete = ['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE'].includes(editorRole);

    // specific role-based restrictions
    if (['HOD', 'FACULTY'].includes(editorRole)) {
        // Fetch target user's role first
        const [target] = await db.query('SELECT role FROM users WHERE id = ?', [id]);
        if (!target.length) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get target user's department based on their role
        let targetDeptQuery;
        if (target[0]?.role === 'FACULTY' || target[0]?.role === 'HOD' || target[0]?.role === 'NON_TEACHING') {
            targetDeptQuery = 'SELECT department_id FROM faculty WHERE user_id = ?';
        } else if (target[0]?.role === 'STUDENT') {
            targetDeptQuery = 'SELECT department_id FROM students WHERE user_id = ?';
        } else {
            targetDeptQuery = 'SELECT id as department_id FROM departments WHERE hod_id = ?';
        }
        const [targetDept] = await db.query(targetDeptQuery, [id]);

        // Get editor's department
        let editorDeptQuery;
        if (editorRole === 'HOD') {
            editorDeptQuery = 'SELECT id as department_id FROM departments WHERE hod_id = ?';
        } else if (editorRole === 'FACULTY') {
            editorDeptQuery = 'SELECT department_id FROM faculty WHERE user_id = ?';
        }
        const [editorDept] = await db.query(editorDeptQuery, [req.user.id]);

        if (editorRole === 'HOD' && !['FACULTY', 'STUDENT', 'NON_TEACHING'].includes(target[0].role)) {
            return res.status(403).json({ message: 'HOD can only suspend faculty, students and non-teaching staff' });
        }
        if (editorRole === 'FACULTY' && target[0].role !== 'STUDENT') {
            return res.status(403).json({ message: 'Faculty can only suspend students' });
        }
        if (!editorDept.length || !targetDept.length || targetDept[0].department_id !== editorDept[0].department_id) {
            return res.status(403).json({ message: `${editorRole} can only suspend users in their department` });
        }
    }

    // Prevent self-deletion
    if (String(req.user.id) === String(id)) {
        return res.status(400).json({ message: 'Cannot suspend your own account' });
    }

    let conn;
    let txStarted = false;

    try {
        if (!hardDelete) {
            await db.query('UPDATE users SET status = "DELETED" WHERE id = ?', [id]);
            return res.json({ message: 'User deleted successfully' });
        }

        conn = await db.getConnection();
        await conn.beginTransaction();
        txStarted = true;

        const [targetRows] = await conn.query('SELECT id, role FROM users WHERE id = ? LIMIT 1', [id]);
        if (!targetRows.length) {
            await conn.rollback();
            txStarted = false;
            return res.status(404).json({ message: 'User not found' });
        }

        const targetRole = targetRows[0].role;

        if (['FACULTY', 'HOD', 'NON_TEACHING', 'COORDINATOR'].includes(targetRole)) {
            await conn.query('UPDATE students SET faculty_id = NULL WHERE faculty_id = ?', [id]);
            await conn.query('UPDATE students SET co_guide_id = NULL WHERE co_guide_id = ?', [id]);
            await conn.query('UPDATE students SET co_guide_id_2 = NULL WHERE co_guide_id_2 = ?', [id]);
            await conn.query('UPDATE students SET co_guide_id_3 = NULL WHERE co_guide_id_3 = ?', [id]);

            // Cleanup moderator references in all log tables
            const logTablesWithModerator = [
                'clinical_activity_logs', 'lab_activity_logs', 'field_work_logs', 
                'rotation_posting_logs', 'departmental_meeting_logs', 
                'formative_assessment_logs', 'seminar_logs', 'journal_club_logs', 
                'case_presentation_logs', 'group_discussion_logs'
            ];
            for (const table of logTablesWithModerator) {
                try {
                    await conn.query(`UPDATE ${table} SET moderator_id = NULL WHERE moderator_id = ?`, [id]);
                } catch (err) {
                    console.warn(`[DeleteUser] Could not cleanup moderator_id in ${table}:`, err.message);
                }
            }

            await conn.query('UPDATE faculty SET admin_id = (SELECT id FROM users WHERE role = "ADMIN" AND id != ? LIMIT 1) WHERE admin_id = ?', [id, id]);
            await conn.query('DELETE FROM faculty WHERE user_id = ?', [id]);
            await conn.query('DELETE FROM hod WHERE user_id = ?', [id]);
            await conn.query('UPDATE departments SET hod_id = NULL WHERE hod_id = ?', [id]);
        } else if (targetRole === 'STUDENT') {
            await conn.query('DELETE FROM thesis_entries WHERE thesis_topic_id IN (SELECT id FROM thesis_topics WHERE student_id = ?)', [id]);
            await conn.query('DELETE FROM thesis_topics WHERE student_id = ?', [id]);
            await conn.query('DELETE FROM trainee_feedback WHERE user_id = ?', [id]);
            await conn.query('DELETE FROM students WHERE user_id = ?', [id]);
        }

        await conn.query('DELETE FROM users WHERE id = ?', [id]);

        await conn.commit();
        txStarted = false;
        return res.json({ message: 'User deleted successfully' });
    } catch (error) {
        if (conn && txStarted) {
            try {
                await conn.rollback();
            } catch (e) {
                console.error('deleteUser rollback error', e);
            }
        }
        console.error('deleteUser error', error);
        return res.status(500).json({ message: 'Server error' });
    } finally {
        try {
            if (conn) conn.release();
        } catch (e) {
            console.error('deleteUser release error', e);
        }
    }
};

exports.getProfile = async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await db.query(`
            SELECT 
                u.id,
                u.name, 
                u.email, 
                u.role,
                s.student_id,
                u.organization_id as organizationId,
                o.name as organizationName,
                m.name as mentor_name,
                (SELECT name FROM users WHERE id = s.co_guide_id) as co_guide_name,
                h.name as hod_name,
                d.name as department,
                s.date_of_birth,
                s.mbbs_year_of_passing,
                s.mbbs_college,
                s.mbbs_university,
                s.medical_registration_no,
                s.medical_registration_date,
                s.medical_council_name,
                s.permanent_address,
                s.mobile_no,
                s.date_of_joining_pg,
                s.expected_end_date_pg,
                s.profile_photo,
                s.batch as batchId,
                bt.name as batch,
                o.university_name as organizationUniversity,
                f.designation
            FROM users u
            LEFT JOIN students s ON u.id = s.user_id
            LEFT JOIN batches bt ON s.batch = bt.id
            LEFT JOIN faculty f ON u.id = f.user_id
            LEFT JOIN users m ON m.id = s.faculty_id
            LEFT JOIN departments d ON d.id = COALESCE(
                (SELECT id FROM departments WHERE hod_id = u.id LIMIT 1),
                f.department_id,
                s.department_id
            )
            LEFT JOIN users h ON h.id = d.hod_id
            LEFT JOIN organizations o ON u.organization_id = o.id
            WHERE u.id = ?
        `, [userId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('getProfile error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProfile = async (req, res) => {
    const userId = req.user.id;
    const body = req.body || {};
    const {
        name,
        date_of_birth,
        mbbs_year_of_passing,
        mbbs_college,
        mbbs_university,
        medical_registration_no,
        medical_registration_date,
        medical_council_name,
        permanent_address,
        mobile_no,
        date_of_joining_pg,
        expected_end_date_pg,
        organizationName,
        organizationUniversity
    } = body;

    try {
        await db.query('START TRANSACTION');

        // Update organization details if Admin and org info provided
        if (req.user.role === 'ADMIN' && (organizationName || organizationUniversity)) {
            const orgUpdateFields = [];
            const orgParams = [];

            if (organizationName) {
                orgUpdateFields.push('name = ?');
                orgParams.push(organizationName.trim());
            }
            if (organizationUniversity) {
                orgUpdateFields.push('university_name = ?');
                orgParams.push(organizationUniversity.trim());
            }

            if (orgUpdateFields.length > 0) {
                // Ensure we use the organization_id from the authenticated user
                orgParams.push(req.user.organizationId || req.user.organization_id);
                await db.query(
                    `UPDATE organizations SET ${orgUpdateFields.join(', ')} WHERE id = ?`,
                    orgParams
                );
            }
        }

        // Update student biography details if student
        if (req.user.role === 'STUDENT') {
            const updateFields = [];
            const queryParams = [];

            if (date_of_birth !== undefined) { updateFields.push('date_of_birth = ?'); queryParams.push(date_of_birth || null); }
            if (mbbs_year_of_passing !== undefined) { updateFields.push('mbbs_year_of_passing = ?'); queryParams.push(mbbs_year_of_passing || null); }
            if (mbbs_college !== undefined) { updateFields.push('mbbs_college = ?'); queryParams.push(mbbs_college || null); }
            if (mbbs_university !== undefined) { updateFields.push('mbbs_university = ?'); queryParams.push(mbbs_university || null); }
            if (medical_registration_no !== undefined) { updateFields.push('medical_registration_no = ?'); queryParams.push(medical_registration_no || null); }
            if (medical_registration_date !== undefined) { updateFields.push('medical_registration_date = ?'); queryParams.push(medical_registration_date || null); }
            if (medical_council_name !== undefined) { updateFields.push('medical_council_name = ?'); queryParams.push(medical_council_name || null); }
            if (permanent_address !== undefined) { updateFields.push('permanent_address = ?'); queryParams.push(permanent_address || null); }
            if (mobile_no !== undefined) { updateFields.push('mobile_no = ?'); queryParams.push(mobile_no || null); }
            if (date_of_joining_pg !== undefined) { updateFields.push('date_of_joining_pg = ?'); queryParams.push(date_of_joining_pg || null); }
            if (expected_end_date_pg !== undefined) { updateFields.push('expected_end_date_pg = ?'); queryParams.push(expected_end_date_pg || null); }

            if (req.file) {
                const photoUrl = `/uploads/${req.file.filename}`;
                updateFields.push('profile_photo = ?');
                queryParams.push(photoUrl);
            }

            if (updateFields.length > 0) {
                // Ensure student record exists (for new users)
                const [check] = await db.query('SELECT user_id FROM students WHERE user_id = ?', [userId]);
                if (check.length === 0) {
                    // This should theoretically not happen due to syncStudentProfile in createUser, 
                    // but we handle it as a safety measure for data integrity
                    const organizationId = req.user.organizationId || 1;
                    await db.query('INSERT INTO students (user_id, organization_id) VALUES (?, ?)', [userId, organizationId]);
                }
                
                queryParams.push(userId);
                await db.query(`UPDATE students SET ${updateFields.join(', ')} WHERE user_id = ?`, queryParams);
            }
        }

        await db.query('COMMIT');

        // Return updated profile data for frontend state synchronization
        const [updatedProfile] = await db.query(`
            SELECT 
                u.id, u.name, u.email, u.role, s.student_id,
                u.organization_id as organizationId, o.name as organizationName,
                m.name as mentor_name, (SELECT name FROM users WHERE id = s.co_guide_id) as co_guide_name,
                d.name as department, s.date_of_birth, s.mbbs_year_of_passing,
                s.mbbs_college, s.mbbs_university, s.medical_registration_no,
                s.medical_registration_date, s.medical_council_name, s.permanent_address,
                s.mobile_no, s.date_of_joining_pg, s.expected_end_date_pg,
                s.profile_photo, bt.name as batch
            FROM users u
            LEFT JOIN students s ON u.id = s.user_id
            LEFT JOIN batches bt ON s.batch = bt.id
            LEFT JOIN users m ON m.id = s.faculty_id
            LEFT JOIN departments d ON d.id = COALESCE(
                (SELECT id FROM departments WHERE hod_id = u.id LIMIT 1),
                (SELECT department_id FROM faculty WHERE user_id = u.id),
                s.department_id
            )
            LEFT JOIN organizations o ON u.organization_id = o.id
            WHERE u.id = ?
        `, [userId]);

        res.json({ 
            message: 'Profile updated successfully',
            profile: updatedProfile[0]
        });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('updateProfile error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updatePassword = async (req, res) => {
    const userId = req.user.id;
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'New password and confirm password do not match' });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    try {
        const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(oldPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect old password' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('updatePassword error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.bulkCreateUsers = async (req, res) => {
    console.log('[UserManagement] ========== BULK UPLOAD START ==========');
    console.log('[UserManagement] Bulk upload request received. File:', req.file?.originalname, 'Size:', req.file?.size);
    
    if (!req.file) {
        console.log('[UserManagement] ERROR: No file uploaded');
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const MAX_USERS_PER_BATCH = 100;
    
    if (req.file.size > MAX_FILE_SIZE) {
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return res.status(413).json({ message: 'File too large. Maximum size is 10MB.' });
    }

    const creatorRole = req.user.role;
    const organizationId = req.user.organizationId || 1;
    const errors = [];
    let successCount = 0;
    const deptCache = {};
    const adminCache = {};

    try {
        const rawRows = [];
        let rowCount = 0;
        let limitExceeded = false;

        // 1. Streaming Parse with early limit exit
        await new Promise((resolve, reject) => {
            const stream = fs.createReadStream(req.file.path)
                .pipe(csv({ headers: false }));
            
            stream.on('data', (data) => {
                rowCount++;
                if (rowCount > MAX_USERS_PER_BATCH + 10) { // +10 for potential header/comments
                    limitExceeded = true;
                    stream.destroy();
                    resolve();
                } else {
                    rawRows.push(data);
                }
            });
            stream.on('error', (err) => reject(err));
            stream.on('end', resolve);
        });

        if (limitExceeded) {
            throw new Error(`Too many users in file. Maximum ${MAX_USERS_PER_BATCH} users per batch allowed.`);
        }

        // 2. Identify Headers
        let headerIdx = -1;
        const headers = [];
        for (let i = 0; i < rawRows.length; i++) {
            const firstCol = (rawRows[i][0] || '').trim().toLowerCase();
            if (firstCol === 'name') {
                headerIdx = i;
                const cols = Object.values(rawRows[i]);
                for (let j = 0; j < cols.length; j++) {
                    headers.push((cols[j] || '').trim().toLowerCase());
                }
                break;
            }
        }

        if (headerIdx === -1) {
            return res.status(400).json({ message: 'Could not find header row. First column must be "name".' });
        }

        // 3. Map Data
        const finalResults = [];
        for (let i = headerIdx + 1; i < rawRows.length; i++) {
            const row = rawRows[i];
            const firstCol = (row[0] || '').trim();
            if (firstCol.startsWith('#') || firstCol === '') continue;
            
            const mapped = {};
            for (let j = 0; j < headers.length; j++) {
                mapped[headers[j]] = (row[j] || '').trim();
            }
            finalResults.push(mapped);
        }

        if (finalResults.length > MAX_USERS_PER_BATCH) {
            return res.status(413).json({ message: `Maximum ${MAX_USERS_PER_BATCH} users per batch allowed.` });
        }

        console.log(`[UserManagement] Processing ${finalResults.length} users...`);

        // 4. Process Loop
        let currentRow = headerIdx + 1;
        for (const user of finalResults) {
            currentRow++;
            const { name, email, role, department, designation, batch, student_id } = user;

            if (!name || !email || !role) {
                errors.push({ row: currentRow, email: email || 'unknown', error: 'Missing required fields (name, email, role)' });
                continue;
            }

            const normalizedRole = String(role).trim().toUpperCase();
            if (!HIERARCHY[creatorRole]?.includes(normalizedRole)) {
                errors.push({ row: currentRow, email, error: `Access Denied: ${creatorRole} cannot create ${normalizedRole}` });
                continue;
            }

            const VALID_DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'Tutor', 'Senior Resident', 'Junior Resident'];
            if (['FACULTY', 'HOD'].includes(normalizedRole) && designation && !VALID_DESIGNATIONS.includes(designation)) {
                errors.push({ row: currentRow, email, error: `Invalid designation. Must be one of ${VALID_DESIGNATIONS.join(', ')}` });
                continue;
            }

            try {
                // Optimization: Faster Bcrypt rounds for bulk operations (8 instead of 10)
                const defaultPassword = crypto.randomBytes(4).toString('hex');
                const hashedPassword = await bcrypt.hash(defaultPassword, 8);

                const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
                if (existing.length) {
                    errors.push({ row: currentRow, email, error: 'User already exists' });
                    continue;
                }

                const [userResult] = await db.query(
                    'INSERT INTO users (organization_id, name, email, password, role, is_password_changed, status, created_at) VALUES (?, ?, ?, ?, ?, FALSE, "ACTIVE", NOW())',
                    [organizationId, name, email, hashedPassword, normalizedRole]
                );

                const userId = userResult.insertId;

                // Non-blocking operations
                sendCredentialEmail({ to: email, name, role: normalizedRole, password: defaultPassword })
                    .catch(e => console.error(`[BulkEmail] Error for ${email}:`, e.message));
                
                notificationController.createNotification(userId, 'INFO', `Welcome to eLogbook! Your account has been created.`, organizationId)
                    .catch(e => console.error(`[BulkNotify] Error for ${userId}:`, e.message));

                if (normalizedRole === 'STUDENT') {
                    let studentDeptId = null;
                    if (department) {
                        const deptNameLower = department.trim().toLowerCase();
                        if (deptCache[deptNameLower]) {
                            studentDeptId = deptCache[deptNameLower];
                        } else {
                            const [deptRows] = await db.query('SELECT id FROM departments WHERE name = ?', [department]);
                            if (deptRows.length) {
                                studentDeptId = deptRows[0].id;
                                deptCache[deptNameLower] = studentDeptId;
                            }
                        }
                    }
                    await syncStudentProfile(userId, organizationId, { batch: batch || null, departmentId: studentDeptId, student_id: student_id || null });
                }

                if (normalizedRole === 'FACULTY' || normalizedRole === 'NON_TEACHING' || normalizedRole === 'HOD') {
                    if (!department) throw new Error('Department is required for this role');
                    
                    const deptNameLower = department.trim().toLowerCase();
                    let deptId = deptCache[deptNameLower];
                    if (!deptId) {
                        const [deptRows] = await db.query('SELECT id FROM departments WHERE name = ?', [department]);
                        if (!deptRows.length) throw new Error(`Department "${department}" not found`);
                        deptId = deptRows[0].id;
                        deptCache[deptNameLower] = deptId;
                    }

                    if (!adminCache[organizationId]) {
                        const [adminRows] = await db.query('SELECT id FROM users WHERE organization_id = ? AND role IN ("ADMIN", "PRINCIPAL") LIMIT 1', [organizationId]);
                        adminCache[organizationId] = adminRows.length ? adminRows[0].id : req.user.id;
                    }

                    await db.query(
                        'INSERT INTO faculty (organization_id, admin_id, department_id, user_id, designation) VALUES (?, ?, ?, ?, ?)',
                        [organizationId, adminCache[organizationId], deptId, userId, designation || (normalizedRole === 'NON_TEACHING' ? 'Non-Teaching' : null)]
                    );

                    if (normalizedRole === 'HOD') {
                        await db.query('UPDATE departments SET hod_id = ? WHERE id = ?', [userId, deptId]);
                        await db.query(
                            'INSERT INTO hod (organization_id, department_id, user_id, name, email) VALUES (?, ?, ?, ?, ?)',
                            [organizationId, deptId, userId, name, email]
                        );
                    }
                }
                successCount++;
            } catch (rowError) {
                console.error(`Row Error (${email}):`, rowError.message);
                errors.push({ row: currentRow, email, error: rowError.message });
            }
        }

        res.json({ message: 'Bulk processing complete', successCount, errorCount: errors.length, errors });

    } catch (err) {
        console.error('[UserManagement] Bulk Upload Crash:', err.message);
        if (!res.headersSent) {
            res.status(err.message.includes('Maximum') ? 413 : 500).json({ message: err.message });
        }
    } finally {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, (e) => { if (e) console.error('Temp cleanup error:', e); });
        }
        console.log('[UserManagement] ========== BULK UPLOAD END ==========');
    }
};


exports.getAllFaculty = async (req, res) => {
    const user = req.user;
    if (!['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE', 'HOD'].includes(user.role)) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    try {
        const query = `
            SELECT 
                u.id,
                u.name,
                u.email,
                u.role,
                f.designation as designation,
                COALESCE(d_hod.name, d.name) as department
            FROM users u
            LEFT JOIN faculty f ON u.id = f.user_id
            LEFT JOIN departments d ON f.department_id = d.id
            LEFT JOIN departments d_hod ON d_hod.hod_id = u.id
            WHERE u.role NOT IN ('STUDENT', 'NON_TEACHING', 'ADMIN')
              AND u.organization_id = ? 
              AND u.status = 'ACTIVE'
            ORDER BY u.name ASC
        `;
        const [faculty] = await db.query(query, [user.organizationId]);
        res.json(faculty);
    } catch (error) {
        console.error('getAllFaculty error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getStudentsByMentor = async (req, res) => {
    const { mentorId } = req.params;
    const userRole = req.user.role;

    if (!['ADMIN', 'HOD', 'FACULTY', 'TUTOR'].includes(userRole)) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    try {
        const query = `
            SELECT 
                u.id, u.name, u.email, u.role, d.name as department, s.batch
            FROM users u
            JOIN students s ON u.id = s.user_id
            LEFT JOIN departments d ON s.department_id = d.id
            WHERE s.faculty_id = ? 
              AND u.status = 'ACTIVE'
            ORDER BY u.name ASC
        `;
        const [students] = await db.query(query, [mentorId]);
        res.json(students);
    } catch (error) {
        console.error('getStudentsByMentor error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getUserDetails = async (req, res) => {
    const { id } = req.params;
    const requesterRole = req.user.role;

    if (!['ADMIN', 'HOD', 'FACULTY', 'TUTOR'].includes(requesterRole)) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    try {
        // Fetch comprehensive student profile
        const [profileRows] = await db.query(`
            SELECT 
                u.id,
                u.name,
                u.email,
                u.role,
                s.student_id as student_id,
                u.status,
                u.created_at,
                d.name as department,
                s.batch as batchId,
                bt.name as batch,
                s.date_of_birth,
                s.date_of_joining_pg,
                s.mobile_no,
                s.permanent_address,
                s.medical_registration_no,
                s.medical_registration_date,
                s.medical_council_name,
                s.mbbs_year_of_passing,
                s.profile_photo,
                m.name as mentor_name,
                m.email as mentor_email,
                (SELECT name FROM users WHERE id = s.co_guide_id) as co_guide_name
            FROM users u
            LEFT JOIN students s ON u.id = s.user_id
            LEFT JOIN batches bt ON s.batch = bt.id
            LEFT JOIN departments d ON s.department_id = d.id
            LEFT JOIN users m ON s.faculty_id = m.id
            WHERE u.id = ? AND u.status != 'DELETED'
        `, [id]);

        if (!profileRows.length) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = profileRows[0];

        // Fetch logbook statistics
        const [logStats] = await db.query(`
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected,
                SUM(CASE WHEN status LIKE '%PENDING%' THEN 1 ELSE 0 END) as pending,
                MIN(date) as first_submission,
                MAX(date) as last_submission
            FROM logs
            WHERE student_id = ?
        `, [id]);

        res.json({
            ...student,
            logStats: logStats[0] || { total: 0, approved: 0, rejected: 0, pending: 0 }
        });
    } catch (error) {
        console.error('getUserDetails error', error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getUserStats = async (req, res) => {
    const { id } = req.params;
    const actor = req.user;

    try {
        // Basic Access Check
        if (actor.role === 'STUDENT' && String(actor.id) !== String(id)) {
            return res.status(403).json({ message: 'Access Denied' });
        }

        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status LIKE 'PENDING%' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected,
                SUM(CASE WHEN status = 'DRAFT' THEN 1 ELSE 0 END) as draft
            FROM logs 
            WHERE student_id = ?
        `, [id]);
        
        res.json(stats[0] || { total: 0, approved: 0, pending: 0, rejected: 0, draft: 0 });
    } catch (error) {
        console.error('getUserStats error', error);
        res.status(500).json({ message: 'Server error' });
    }
};
