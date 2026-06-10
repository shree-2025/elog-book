const db = require('../db');
const notificationController = require('./notificationController');

const AETCOM_FIXED_SKILLS = [
    { sr: 'A', text: 'Attitudes' },
    { sr: '', text: 'Interest, Motivation, Initiative' },
    { sr: '', text: 'Helpfulness, Respect for others' },
    { sr: '', text: 'Punctuality, Responsibility' },
    { sr: '', text: 'Ability to take Advice & Criticism' },
    { sr: 'B', text: 'Ethics & Values' },
    { sr: '', text: 'Trustworthiness' },
    { sr: '', text: 'Confidentiality, Taking Consent' },
    { sr: 'C', text: 'Responsiveness' },
    { sr: '', text: 'Proactiveness, Preparedness' },
    { sr: '', text: 'Prioritizing, Appropriateness' },
    { sr: '', text: 'Response to Error' },
    { sr: 'D', text: 'Communication' },
    { sr: '', text: 'Doctor-Patient' },
    { sr: '', text: 'Doctor-Caregiver' },
    { sr: '', text: 'Intradepartmental' },
    { sr: '', text: 'Interdepartmental' },
    { sr: 'E', text: 'Emotion skills' },
    { sr: '', text: 'Emotion Regulation' },
    { sr: '', text: 'Asking for help' },
    { sr: '', text: 'Active listening, Empathy' },
    { sr: 'F', text: 'Cognitive skills' },
    { sr: '', text: 'Critical Thinking' },
    { sr: '', text: 'Creative Thinking' },
    { sr: '', text: 'Problem Solving' },
    { sr: '', text: 'Decision making' },
];

const MANAGEMENT_FIXED_SKILLS = [
    { sr: 'G', text: 'Organizing Skills' },
    { sr: '', text: 'Internal session, Group Discussion' },
    { sr: '', text: 'Workshop, Conference, CME etc.' },
    { sr: '', text: 'Extracurricular' },
    { sr: 'H', text: 'Leadership Skills' },
    { sr: '', text: 'Patient welfare' },
    { sr: '', text: 'Student welfare' },
    { sr: '', text: 'Team building' },
    { sr: '', text: 'Project related' },
    { sr: '', text: 'Extracurricular' },
    { sr: 'I', text: 'Management Skills' },
    { sr: '', text: 'Patient, Caregiver' },
    { sr: '', text: 'OPD work, Ward work' },
    { sr: '', text: 'Referral, Negotiation' },
    { sr: '', text: 'Budget handling' },
    { sr: '', text: 'Project management' },
    { sr: 'J', text: 'Reporting Skills' },
    { sr: '', text: 'Clinical data' },
    { sr: '', text: 'Admin data' },
    { sr: '', text: 'Project report' },
    { sr: '', text: 'Thesis, Publication' },
    { sr: 'K', text: 'Oratory Skills' },
    { sr: '', text: 'Teaching related' },
    { sr: '', text: 'Group, Debate etc.' },
    { sr: '', text: 'Dialogue with Community' },
    { sr: '', text: 'Language & Vocabulary' },
];

const FORMATIVE_FIXED_SKILLS = [
    { sr: 'A', text: 'ATTENDANCE' },
    { sr: 'a', text: 'Regular /Irregular' },
    { sr: 'b', text: 'Total leave taken during the term' },
    { sr: 'B', text: 'TECHNICAL PERFORMANCE (Good/Fair/Poor)' },
    { sr: 'a', text: 'Theory/knowledge (K/KH)' },
    { sr: 'b', text: 'Practical/Clinical (S/SH)' },
    { sr: 'c', text: 'Procedural (P)' },
    { sr: 'C', text: 'ATTITUDE AND BEHAVIOURAL PROBLEMS (Good/Fair/Poor)' },
    { sr: 'a', text: 'Attitude towards learning' },
    { sr: 'b', text: 'Attitude towards work' },
    { sr: 'c', text: 'Patients and their relatives' },
    { sr: 'd', text: 'Co-workers / Team' },
    { sr: 'e', text: 'Complaints against resident if any' },
    { sr: 'f', text: 'Steps taken in relation to (e) e.g. verbal /written memo' },
    { sr: 'D', text: 'TEACHING ABILITY(numbers & topics) (Good/Fair/Poor)' },
    { sr: 'a', text: 'Teachings or Clinics taken/month' },
    { sr: 'b', text: 'Assignments Assessment' },
    { sr: 'E', text: 'RESEARCH AND LEARNING (with details) (Good/Fair/Poor)' },
    { sr: 'a', text: 'Dissertation subject, progress & review' },
    { sr: 'b', text: 'Participation in Academic Activities (1. Lectures 2. Seminars/CMEs 3. Journal clubs 4. Case Conferences)' },
    { sr: 'F', text: 'LOGBOOK MAINTENANCE ' },
    { sr: 'a', text: 'Regularity Good/Fair/Poor' },
    { sr: 'b', text: 'OVERALL ASSESSMENT Good/Fair/Poor' },
    { sr: 'H', text: 'REMARKS' },
    { sr: 'a', text: 'whether term granted or not (Y/N)' },
    { sr: 'b', text: 'whether he/she should be continued or not (Y/N)' },
];

const DEFAULT_ACTIVITIES = {
    'Orientation Phase': [
        { name: 'Departmental Roles and Responsibilities', description: '' },
        { name: 'PG orientation schedule', description: '' }
    ],
    'Research': [
        { name: 'Thesis', description: '*Topic selection and submission in 3months (1st Year)' }
    ],
    'Academic': [
        { name: 'Theory lectures', description: '' },
        { name: 'Group discussion', description: '' },
        { name: 'Seminar', description: '' },
        { name: 'Journal Clubs Attended', description: '' },
        { name: 'Case Presentation', description: '' },
        { name: 'Guest Lectures', description: '' },
        { name: 'Teaching Activity', description: '' },
        { name: 'BCBR', description: 'Basic Course in Biomedical Research' },
        { name: 'CME', description: 'Continuing Medical Education' },
        { name: 'Workshop', description: '' },
        { 
            name: 'Departmental Meeting', 
            description: '',
            syllabus_items: JSON.stringify([
                { sr: '1', text: 'Mortality Meeting' },
                { sr: '2', text: 'Inter Departmental Meeting' }
            ])
        }
    ],
    'Clinical & Practical Experience': [
        { name: 'Rotation in various departments/fields', description: '' },
        { name: 'DRP', description: 'Departmental Rotation Program' },
        { name: 'Clinical Activity', description: '' },
        { name: 'Lab Activity', description: '' },
        { name: 'Field Work', description: '' },
        { name: 'Health Camps', description: '' }
    ],
    'AETCOM': [
        { name: 'AETCOM', description: '', category: 'AETCOM' }
    ],
    'Achievements': [
        { name: 'Curricular Achievements', description: '' },
        { name: 'Extracurricular Achievements', description: '' }
    ],
    'Formative Assessments': [
        { name: 'Formative Assessments', description: '', category: 'FORMATIVE' },
        { name: 'Terminal Exam', description: '', category: 'TERMINAL' }
    ]
};

/**
 * Fetch the full logbook structure (sections and activities) for a department.
 */
exports.getStructure = async (req, res) => {
    const { departmentId } = req.query;
    const isStudent = req.user.role === 'STUDENT';

    if (!departmentId) {
        return res.status(400).json({ message: 'Department ID is required' });
    }

    try {
        // Fetch sections — filter by status if student
        let sectionsQuery = `SELECT * FROM log_sections WHERE department_id = ?`;
        let sectionsParams = [departmentId];

        if (isStudent) {
            sectionsQuery += ` AND status = 'ACTIVE'`;
        }

        sectionsQuery += ` ORDER BY display_order ASC`;

        const [sections] = await db.execute(sectionsQuery, sectionsParams);

        if (sections.length === 0) {
            return res.json([]);
        }

        // Fetch all activities for these sections - filter by status if student
        const sectionIds = sections.map(s => s.id);
        let activitiesQuery = `SELECT * FROM log_activities WHERE section_id IN (?)`;
        if (isStudent) {
            activitiesQuery += ` AND status = 'ACTIVE'`;
        }
        activitiesQuery += ` ORDER BY display_order ASC`;

        const [activities] = await db.query(activitiesQuery, [sectionIds]);

        // Map activities to sections
        const structure = sections.map(section => ({
            ...section,
            activities: activities.filter(a => a.section_id === section.id).map(a => {
                // HARDCODE: If appraisal, ignore DB syllabus_items and use system-fixed ones
                if (a.category === 'APPRAISAL' || a.category === 'FORMATIVE') {
                    const title = (a.name || '').toUpperCase();
                    if (title.includes('MANAGEMENT')) {
                        return { ...a, syllabus_items: JSON.stringify(MANAGEMENT_FIXED_SKILLS) };
                    } else if (title.includes('FORMATIVE')) {
                        return { ...a, syllabus_items: JSON.stringify(FORMATIVE_FIXED_SKILLS) };
                    } else {
                        return { ...a, syllabus_items: JSON.stringify(AETCOM_FIXED_SKILLS) };
                    }
                }
                return a;
            })
        }));

        res.json(structure);
    } catch (error) {
        console.error('[LogbookStructure] Error fetching structure:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * Create or Update a Section (HOD/Admin only)
 */
exports.createSection = async (req, res) => {
    const { id, departmentId, name, displayOrder, status } = req.body;
    const organizationId = req.user.organizationId || 1;

    try {
        if (id) {
            await db.execute(
                `UPDATE log_sections SET name = ?, display_order = ?, status = ? WHERE id = ?`,
                [name, displayOrder || 0, status || 'ACTIVE', id]
            );
            return res.json({ message: 'Section updated successfully', id });
        } else {
            const [result] = await db.execute(
                `INSERT INTO log_sections (organization_id, department_id, name, display_order, status) 
                 VALUES (?, ?, ?, ?, ?)`,
                [organizationId, departmentId, name, displayOrder || 0, status || 'ACTIVE']
            );
            return res.json({ message: 'Section created successfully', id: result.insertId });
        }
    } catch (error) {
        console.error('[LogbookStructure] Error saving section:', error);
        res.status(500).json({ message: 'Internal server error' });
    }

    // Notifications after successful save/update
    try {
        const action = id ? 'updated' : 'created';
        const msg = `Section "${name}" has been ${action} in your department.`;

        // 1. Notify HOD if edited by NON_TEACHING
        if (req.user.role === 'NON_TEACHING') {
            const [dept] = await db.query('SELECT hod_id FROM departments WHERE id = ?', [departmentId]);
            if (dept.length && dept[0].hod_id) {
                await notificationController.createNotification(dept[0].hod_id, 'INFO', `Staff member ${req.user.name} ${action} section "${name}" in your department.`, organizationId);
            }
        }

        // 2. Notify all students in this department
        const [students] = await db.query('SELECT user_id FROM students WHERE department_id = ?', [departmentId]);
        for (const student of students) {
            await notificationController.createNotification(student.user_id, 'INFO', `Your logbook structure has been updated: Section "${name}" ${action}.`, organizationId);
        }
    } catch (notifyErr) {
        console.error('[Notification Error]:', notifyErr);
    }
};

/**
 * Create or Update an Activity (HOD/Admin only)
 */
exports.createActivity = async (req, res) => {
    const { id, sectionId, name, description, competencyId, requiresEvidence, maxEntries, displayOrder, status, category } = req.body;

    try {
        if (id) {
            await db.execute(
                `UPDATE log_activities SET 
                    name = ?, description = ?, competency_id = ?, 
                    requires_evidence = ?, max_entries = ?, display_order = ?, status = ?,
                    syllabus_items = ?, category = ? 
                 WHERE id = ?`,
                [name || '', description || null, competencyId || null, requiresEvidence ? 1 : 0, maxEntries || 0, displayOrder || 0, status || 'ACTIVE', req.body.syllabusItems || null, category || 'GENERIC', id]
            );
            return res.json({ message: 'Activity updated successfully', id });
        } else {
            const [result] = await db.execute(
                `INSERT INTO log_activities (section_id, name, description, competency_id, requires_evidence, max_entries, display_order, status, syllabus_items, category) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [sectionId || null, name || '', description || null, competencyId || null, requiresEvidence ? 1 : 0, maxEntries || 0, displayOrder || 0, status || 'ACTIVE', req.body.syllabusItems || null, category || 'GENERIC']
            );
            return res.json({ message: 'Activity created successfully', id: result.insertId });
        }
    } catch (error) {
        console.error('[LogbookStructure] Error saving activity:', error);
        res.status(500).json({ message: 'Internal server error' });
    }

    // Notifications after successful activity save/update
    try {
        const action = id ? 'updated' : 'created';
        const [sectionInfo] = await db.query('SELECT department_id, name as sectionName FROM log_sections WHERE id = ?', [sectionId]);

        if (sectionInfo.length) {
            const { department_id, sectionName } = sectionInfo[0];
            const orgTitle = req.user.organizationId || 1;

            // Notify HOD if NON_TEACHING
            if (req.user.role === 'NON_TEACHING') {
                const [dept] = await db.query('SELECT hod_id FROM departments WHERE id = ?', [department_id]);
                if (dept.length && dept[0].hod_id) {
                    await notificationController.createNotification(dept[0].hod_id, 'INFO', `Staff ${req.user.name} ${action} activity "${name}" in "${sectionName}".`, orgTitle);
                }
            }

            // Notify Students - No longer filter by batch_id
            const [students] = await db.query('SELECT user_id FROM students WHERE department_id = ?', [department_id]);
            for (const student of students) {
                await notificationController.createNotification(student.user_id, 'INFO', `Logbook Update: New changes in "${sectionName}" activity list.`, orgTitle);
            }
        }
    } catch (notifyErr) {
        console.error('[Notification Error]:', notifyErr);
    }
};

/**
 * Soft delete or disable a section/activity
 */
exports.deleteSection = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.execute('SELECT is_fixed FROM log_sections WHERE id = ?', [id]);
        if (rows.length && rows[0].is_fixed) {
            return res.status(403).json({ message: 'Fixed sections cannot be deleted, only deactivated.' });
        }
        await db.execute(`DELETE FROM log_sections WHERE id = ?`, [id]);
        res.json({ message: 'Section deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting section' });
    }
};

exports.deleteActivity = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.execute('SELECT is_fixed FROM log_activities WHERE id = ?', [id]);
        if (rows.length && rows[0].is_fixed) {
            return res.status(403).json({ message: 'Fixed activities cannot be deleted, only deactivated.' });
        }
        await db.execute(`DELETE FROM log_activities WHERE id = ?`, [id]);
        res.json({ message: 'Activity deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting activity' });
    }
};

/**
 * Seed default sections for a department (called upon department creation)
 */
exports.seedDefaultSections = async (organizationId, departmentId) => {
    const defaultSections = [
        'Orientation Phase',
        'Research',
        'Academic',
        'Clinical & Practical Experience',
        'AETCOM',
        'Achievements',
        'Formative Assessments'
    ];

    try {
        for (let i = 0; i < defaultSections.length; i++) {
            const sectionName = defaultSections[i];
            let sectionId;

            // 1. Handle Section
            const [existingSection] = await db.execute(
                'SELECT id FROM log_sections WHERE department_id = ? AND name = ?',
                [departmentId, sectionName]
            );

            if (!existingSection.length) {
                const [result] = await db.execute(
                    `INSERT INTO log_sections (organization_id, department_id, name, display_order, is_fixed, status) 
                     VALUES (?, ?, ?, ?, 1, 'ACTIVE')`,
                    [organizationId, departmentId, sectionName, i + 1]
                );
                sectionId = result.insertId;
            } else {
                sectionId = existingSection[0].id;
                await db.execute(
                    'UPDATE log_sections SET is_fixed = 1, display_order = ? WHERE id = ?',
                    [i + 1, sectionId]
                );
            }

            // 2. Handle Activities for this Section
            const activities = DEFAULT_ACTIVITIES[sectionName] || [];
            for (let j = 0; j < activities.length; j++) {
                const act = activities[j];
                // Check if activity already exists (handles direct match or same name with a potential suffix like '0')
                const [existingAct] = await db.execute(
                    'SELECT id FROM log_activities WHERE section_id = ? AND (name = ? OR name LIKE ?)',
                    [sectionId, act.name, act.name + '%']
                );

                if (!existingAct.length) {
                    await db.execute(
                        `INSERT INTO log_activities (section_id, name, description, category, display_order, is_fixed, status, syllabus_items) 
                         VALUES (?, ?, ?, ?, ?, 1, 'ACTIVE', ?)`,
                        [sectionId, act.name, act.description || '', act.category || 'GENERIC', j + 1, act.syllabus_items || null]
                    );
                } else {
                    // Update the first match and mark it as fixed
                    await db.execute(
                        'UPDATE log_activities SET name = ?, description = ?, category = ?, is_fixed = 1, display_order = ?, syllabus_items = ? WHERE id = ?',
                        [act.name, act.description || '', act.category || 'GENERIC', j + 1, act.syllabus_items || null, existingAct[0].id]
                    );
                }
            }
        }
        return true;
    } catch (error) {
        console.error('[Seeding Error] Failed to seed default structure:', error);
        return false;
    }
};
