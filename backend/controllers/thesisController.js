const db = require('../db');
const notificationController = require('./notificationController');

exports.getMyThesisTopic = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM thesis_topics WHERE student_id = ? LIMIT 1',
            [req.user.id]
        );
        res.json(rows.length ? rows[0] : null);
    } catch (error) {
        console.error('getMyThesisTopic error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getThesisEntries = async (req, res) => {
    const user = req.user;
    const { status } = req.query;

    try {
        let query = `
            SELECT
                te.*,
                tt.main_topic,
                tt.student_id,
                su.name AS student_name,
                d.name AS department_name
            FROM thesis_entries te
            INNER JOIN thesis_topics tt ON tt.id = te.thesis_topic_id
            LEFT JOIN users su ON su.id = tt.student_id
            LEFT JOIN students s ON s.user_id = tt.student_id
            LEFT JOIN departments d ON d.id = s.department_id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND te.status = ?';
            params.push(status);
        }

        if (user.role === 'FACULTY') {
            query += ' AND s.faculty_id = ?';
            params.push(user.id);
        } else if (user.role === 'HOD') {
            query += ' AND s.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
            params.push(user.id);
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        query += ' ORDER BY te.start_date DESC, te.id DESC';
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error('getThesisEntries error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.approveThesisEntry = async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const { faculty_remarks } = req.body;

    try {
        const [rows] = await db.query(
            `
            SELECT te.id, tt.student_id
            FROM thesis_entries te
            INNER JOIN thesis_topics tt ON tt.id = te.thesis_topic_id
            WHERE te.id = ?
            `,
            [id]
        );

        if (!rows.length) return res.status(404).json({ message: 'Entry not found' });

        if (user.role === 'FACULTY') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ? LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role === 'HOD') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1) LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await db.query(
            'UPDATE thesis_entries SET status = "APPROVED", faculty_remarks = ?, updated_at = NOW() WHERE id = ?',
            [faculty_remarks || null, id]
        );

        await notificationController.notifyLogStatusUpdate('TH_' + id, 'APPROVED', faculty_remarks);

        res.json({ message: 'Entry approved' });
    } catch (error) {
        console.error('approveThesisEntry error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.rejectThesisEntry = async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const { faculty_remarks } = req.body;

    try {
        const [rows] = await db.query(
            `
            SELECT te.id, tt.student_id
            FROM thesis_entries te
            INNER JOIN thesis_topics tt ON tt.id = te.thesis_topic_id
            WHERE te.id = ?
            `,
            [id]
        );

        if (!rows.length) return res.status(404).json({ message: 'Entry not found' });

        if (user.role === 'FACULTY') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ? LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role === 'HOD') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1) LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await db.query(
            'UPDATE thesis_entries SET status = "REJECTED", faculty_remarks = ?, updated_at = NOW() WHERE id = ?',
            [faculty_remarks || null, id]
        );

        await notificationController.notifyLogStatusUpdate('TH_' + id, 'REJECTED', faculty_remarks);

        res.json({ message: 'Entry rejected' });
    } catch (error) {
        console.error('rejectThesisEntry error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createOrUpdateMyThesisTopic = async (req, res) => {
    const { main_topic } = req.body;
    const studentId = req.user.id;

    if (!main_topic || !String(main_topic).trim()) {
        return res.status(400).json({ message: 'main_topic is required' });
    }

    try {
        const [existing] = await db.query(
            'SELECT id, status FROM thesis_topics WHERE student_id = ? LIMIT 1',
            [studentId]
        );

        if (existing.length) {
            if (existing[0].status === 'APPROVED') {
                return res.status(400).json({ message: 'Topic already approved and cannot be changed' });
            }
            await db.query(
                'UPDATE thesis_topics SET main_topic = ?, status = "PENDING_FACULTY", faculty_remarks = NULL, approved_at = NULL, updated_at = NOW() WHERE id = ?',
                [main_topic, existing[0].id]
            );

            await notificationController.notifyLogSubmission(studentId, 'TT_' + existing[0].id, true);

            return res.json({ message: 'Thesis topic updated and sent for approval' });
        }

        const [result] = await db.query(
            'INSERT INTO thesis_topics (student_id, main_topic, status, submitted_at) VALUES (?, ?, "PENDING_FACULTY", NOW())',
            [studentId, main_topic]
        );

        await notificationController.notifyLogSubmission(studentId, 'TT_' + result.insertId, false);

        res.status(201).json({ message: 'Thesis topic created and sent for approval', id: result.insertId });
    } catch (error) {
        console.error('createOrUpdateMyThesisTopic error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getPendingThesisTopics = async (req, res) => {
    const user = req.user;
    try {
        let query = `
            SELECT
                tt.*,
                su.name AS student_name,
                d.name AS department_name
            FROM thesis_topics tt
            LEFT JOIN users su ON su.id = tt.student_id
            LEFT JOIN students s ON s.user_id = tt.student_id
            LEFT JOIN departments d ON d.id = s.department_id
            WHERE tt.status = "PENDING_FACULTY"
        `;
        const params = [];

        if (user.role === 'FACULTY') {
            query += ' AND s.faculty_id = ?';
            params.push(user.id);
        } else if (user.role === 'HOD') {
            query += ' AND s.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
            params.push(user.id);
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        query += ' ORDER BY tt.submitted_at DESC';
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error('getPendingThesisTopics error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getThesisTopics = async (req, res) => {
    const user = req.user;
    const { status } = req.query;

    try {
        let query = `
            SELECT
                tt.*,
                su.name AS student_name,
                d.name AS department_name
            FROM thesis_topics tt
            LEFT JOIN users su ON su.id = tt.student_id
            LEFT JOIN students s ON s.user_id = tt.student_id
            LEFT JOIN departments d ON d.id = s.department_id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND tt.status = ?';
            params.push(status);
        }

        if (user.role === 'FACULTY') {
            query += ' AND s.faculty_id = ?';
            params.push(user.id);
        } else if (user.role === 'HOD') {
            query += ' AND s.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
            params.push(user.id);
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        query += ' ORDER BY tt.submitted_at DESC, tt.id DESC';
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error('getThesisTopics error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.approveThesisTopic = async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const { faculty_remarks } = req.body;

    try {
        const [rows] = await db.query(
            `
            SELECT tt.id, tt.student_id
            FROM thesis_topics tt
            LEFT JOIN students s ON s.user_id = tt.student_id
            WHERE tt.id = ?
            `,
            [id]
        );

        if (!rows.length) return res.status(404).json({ message: 'Topic not found' });

        if (user.role === 'FACULTY') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ? LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role === 'HOD') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1) LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await db.query(
            'UPDATE thesis_topics SET status = "APPROVED", faculty_remarks = ?, approved_at = NOW(), updated_at = NOW() WHERE id = ?',
            [faculty_remarks || null, id]
        );

        await notificationController.notifyLogStatusUpdate('TT_' + id, 'APPROVED', faculty_remarks);

        res.json({ message: 'Topic approved' });
    } catch (error) {
        console.error('approveThesisTopic error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.rejectThesisTopic = async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const { faculty_remarks } = req.body;

    try {
        const [rows] = await db.query(
            `
            SELECT tt.id, tt.student_id
            FROM thesis_topics tt
            LEFT JOIN students s ON s.user_id = tt.student_id
            WHERE tt.id = ?
            `,
            [id]
        );

        if (!rows.length) return res.status(404).json({ message: 'Topic not found' });

        if (user.role === 'FACULTY') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ? LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role === 'HOD') {
            const [check] = await db.query('SELECT 1 FROM students WHERE user_id = ? AND department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1) LIMIT 1', [rows[0].student_id, user.id]);
            if (!check.length) return res.status(403).json({ message: 'Forbidden' });
        } else if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await db.query(
            'UPDATE thesis_topics SET status = "REJECTED", faculty_remarks = ?, approved_at = NULL, updated_at = NOW() WHERE id = ?',
            [faculty_remarks || null, id]
        );

        await notificationController.notifyLogStatusUpdate('TT_' + id, 'REJECTED', faculty_remarks);

        res.json({ message: 'Topic rejected' });
    } catch (error) {
        console.error('rejectThesisTopic error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMyThesisEntries = async (req, res) => {
    const studentId = req.user.id;
    try {
        const [topicRows] = await db.query('SELECT id, status FROM thesis_topics WHERE student_id = ? LIMIT 1', [studentId]);
        if (!topicRows.length) return res.json([]);

        const [rows] = await db.query(
            'SELECT * FROM thesis_entries WHERE thesis_topic_id = ? ORDER BY start_date DESC, id DESC',
            [topicRows[0].id]
        );
        res.json(rows);
    } catch (error) {
        console.error('getMyThesisEntries error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createMyThesisEntry = async (req, res) => {
    const studentId = req.user.id;
    const { start_date, end_date, detail_of_discussion } = req.body;

    if (!start_date || !end_date || !detail_of_discussion) {
        return res.status(400).json({ message: 'start_date, end_date, detail_of_discussion are required' });
    }

    if (new Date(end_date) < new Date(start_date)) {
        return res.status(400).json({ message: 'End date cannot be earlier than start date' });
    }

    try {
        const [topicRows] = await db.query('SELECT id, status FROM thesis_topics WHERE student_id = ? LIMIT 1', [studentId]);
        if (!topicRows.length) {
            return res.status(400).json({ message: 'Create thesis topic first' });
        }
        if (topicRows[0].status !== 'APPROVED') {
            return res.status(400).json({ message: 'Thesis topic must be approved before adding entries' });
        }

        const [result] = await db.query(
            'INSERT INTO thesis_entries (thesis_topic_id, start_date, end_date, detail_of_discussion, status, created_at, updated_at) VALUES (?, ?, ?, ?, "PENDING_FACULTY", NOW(), NOW())',
            [topicRows[0].id, start_date, end_date, detail_of_discussion]
        );

        await notificationController.notifyLogSubmission(studentId, 'TH_' + result.insertId, false);

        res.status(201).json({ message: 'Thesis entry created', id: result.insertId });
    } catch (error) {
        console.error('createMyThesisEntry error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteMyThesisEntry = async (req, res) => {
    const studentId = req.user.id;
    const { id } = req.params;

    try {
        const [result] = await db.query(
            `
            DELETE te
            FROM thesis_entries te
            INNER JOIN thesis_topics tt ON tt.id = te.thesis_topic_id
            WHERE te.id = ? AND tt.student_id = ? AND te.status IN ("DRAFT", "PENDING_FACULTY", "REJECTED")
            `,
            [id, studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Entry not found or cannot be deleted' });
        }
        res.json({ message: 'Entry deleted successfully' });
    } catch (error) {
        console.error('deleteMyThesisEntry error', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateMyThesisEntry = async (req, res) => {
    const studentId = req.user.id;
    const { id } = req.params;
    const { start_date, end_date, detail_of_discussion } = req.body;

    if (!start_date || !end_date || !detail_of_discussion) {
        return res.status(400).json({ message: 'start_date, end_date, detail_of_discussion are required' });
    }

    if (new Date(end_date) < new Date(start_date)) {
        return res.status(400).json({ message: 'End date cannot be earlier than start date' });
    }

    try {
        const [oldEntry] = await db.query('SELECT status FROM thesis_entries WHERE id = ?', [id]);
        const oldStatus = oldEntry.length ? oldEntry[0].status : null;

        const [result] = await db.query(
            `
            UPDATE thesis_entries te
            INNER JOIN thesis_topics tt ON tt.id = te.thesis_topic_id
            SET te.start_date = ?, te.end_date = ?, te.detail_of_discussion = ?, te.status = "PENDING_FACULTY", te.updated_at = NOW()
            WHERE te.id = ? AND tt.student_id = ? AND te.status IN ("DRAFT", "PENDING_FACULTY", "REJECTED")
            `,
            [start_date, end_date, detail_of_discussion, id, studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Entry not found or cannot be updated' });
        }

        if (oldStatus === 'REJECTED') {
            await notificationController.notifyLogSubmission(studentId, 'TH_' + id, true);
        }

        res.json({ message: 'Entry updated successfully' });
    } catch (error) {
        console.error('updateMyThesisEntry error', error);
        res.status(500).json({ message: 'Server error' });
    }
};
