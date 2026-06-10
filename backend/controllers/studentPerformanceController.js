const db = require('../db');

// --- Attendance Methods ---

exports.addAttendance = async (req, res) => {
    const { studentId, academicYear, totalClasses, attendedClasses, monthYear, remarks } = req.body;
    const facultyId = req.user.id;
    const organizationId = req.user.organizationId || 1;

    try {
        if (!studentId || !academicYear || totalClasses === undefined || attendedClasses === undefined) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Verify faculty has permission (student is assigned to them)
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(
                'SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ?',
                [studentId, facultyId]
            );
            if (check.length === 0) {
                return res.status(403).json({ message: 'Access Denied: Student not assigned to you' });
            }
        }

        const [result] = await db.query(
            `INSERT INTO student_attendance 
             (organization_id, student_id, faculty_id, academic_year, total_classes, attended_classes, month_year, remarks) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [organizationId, studentId, facultyId, academicYear, totalClasses, attendedClasses, monthYear || null, remarks || null]
        );

        res.status(201).json({ message: 'Attendance added successfully', id: result.insertId });
    } catch (error) {
        console.error('addAttendance error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateAttendance = async (req, res) => {
    const { id } = req.params;
    const { academicYear, totalClasses, attendedClasses, monthYear, remarks } = req.body;
    const facultyId = req.user.id;

    try {
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(`SELECT 1 FROM student_attendance WHERE id = ? AND faculty_id = ?`, [id, facultyId]);
            if (check.length === 0) {
                 return res.status(403).json({ message: 'Access Denied: You can only edit records you created' });
            }
        }

        await db.query(
            `UPDATE student_attendance 
             SET academic_year = ?, total_classes = ?, attended_classes = ?, month_year = ?, remarks = ?
             WHERE id = ?`,
            [academicYear, totalClasses, attendedClasses, monthYear || null, remarks || null, id]
        );

        res.json({ message: 'Attendance updated successfully' });
    } catch (error) {
        console.error('updateAttendance error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAttendance = async (req, res) => {
    const { studentId } = req.params;
    const { year } = req.query; 

    try {
        // Faculty permission check
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(
                'SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ?',
                [studentId, req.user.id]
            );
            if (check.length === 0) {
                 return res.status(403).json({ message: 'Access Denied: Student not assigned to you' });
            }
        }

        let query = `SELECT * FROM student_attendance WHERE student_id = ?`;
        let params = [studentId];

        if (year && year !== 'ALL') {
             query += ` AND academic_year = ?`;
             params.push(year);
        }

        query += ` ORDER BY created_at DESC`;

        const [rows] = await db.query(query, params);
        
        const camelCaseRows = rows.map(r => ({
            id: r.id,
            organizationId: r.organization_id,
            studentId: r.student_id,
            facultyId: r.faculty_id,
            academicYear: r.academic_year,
            totalClasses: r.total_classes,
            attendedClasses: r.attended_classes,
            attendancePercentage: parseFloat(r.attendance_percentage),
            monthYear: r.month_year,
            remarks: r.remarks,
            createdAt: r.created_at,
            updatedAt: r.updated_at
        }));

        res.json(camelCaseRows);
    } catch (error) {
        console.error('getAttendance error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// --- Marks Methods ---

exports.addMarks = async (req, res) => {
    const { studentId, academicYear, subject, marksObtained, totalMark, examType, remarks } = req.body;
    const facultyId = req.user.id;
    const organizationId = req.user.organizationId || 1;

    try {
        if (!studentId || !academicYear || !subject || marksObtained === undefined || totalMark === undefined || !examType) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Verify faculty has permission (student is assigned to them)
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(
                'SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ?',
                [studentId, facultyId]
            );
            if (check.length === 0) {
                return res.status(403).json({ message: 'Access Denied: Student not assigned to you' });
            }
        }

        const [result] = await db.query(
            `INSERT INTO student_marks 
             (organization_id, student_id, faculty_id, academic_year, subject, marks_obtained, total_mark, exam_type, remarks) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [organizationId, studentId, facultyId, academicYear, subject, marksObtained, totalMark, examType, remarks || null]
        );

        res.status(201).json({ message: 'Marks added successfully', id: result.insertId });
    } catch (error) {
        console.error('addMarks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateMarks = async (req, res) => {
    const { id } = req.params;
    const { academicYear, subject, marksObtained, totalMark, examType, remarks } = req.body;
    const facultyId = req.user.id;

    try {
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(`SELECT 1 FROM student_marks WHERE id = ? AND faculty_id = ?`, [id, facultyId]);
            if (check.length === 0) {
                 return res.status(403).json({ message: 'Access Denied: You can only edit records you created' });
            }
        }

        await db.query(
            `UPDATE student_marks 
             SET academic_year = ?, subject = ?, marks_obtained = ?, total_mark = ?, exam_type = ?, remarks = ?
             WHERE id = ?`,
            [academicYear, subject, marksObtained, totalMark, examType, remarks || null, id]
        );

        res.json({ message: 'Marks updated successfully' });
    } catch (error) {
        console.error('updateMarks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMarks = async (req, res) => {
    const { studentId } = req.params;
    const { year } = req.query;

    try {
        // Faculty permission check
        if (req.user.role === 'FACULTY') {
            const [check] = await db.query(
                'SELECT 1 FROM students WHERE user_id = ? AND faculty_id = ?',
                [studentId, req.user.id]
            );
            if (check.length === 0) {
                 return res.status(403).json({ message: 'Access Denied: Student not assigned to you' });
            }
        }

        let query = `SELECT * FROM student_marks WHERE student_id = ?`;
        let params = [studentId];

        if (year && year !== 'ALL') {
             query += ` AND academic_year = ?`;
             params.push(year);
        }

        query += ` ORDER BY created_at DESC`;

        const [rows] = await db.query(query, params);
        
        const camelCaseRows = rows.map(r => ({
            id: r.id,
            organizationId: r.organization_id,
            studentId: r.student_id,
            facultyId: r.faculty_id,
            academicYear: r.academic_year,
            subject: r.subject,
            marksObtained: parseFloat(r.marks_obtained),
            totalMark: parseFloat(r.total_mark),
            examType: r.exam_type,
            remarks: r.remarks,
            createdAt: r.created_at,
            updatedAt: r.updated_at
        }));

        res.json(camelCaseRows);
    } catch (error) {
        console.error('getMarks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
