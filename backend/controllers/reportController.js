const db = require('../db');

exports.getAuditTrail = async (req, res) => {
    const user = req.user;

    // RBAC: Students shouldn't see system audits
    if (user.role === 'STUDENT') {
        return res.status(403).json({ message: 'Access Denied' });
    }

    try {
        const [audits] = await db.query(`
            SELECT a.*, u.name as actorName 
            FROM audit_trails a 
            LEFT JOIN users u ON a.actor_id = u.id 
            ORDER BY a.timestamp DESC 
            LIMIT 50
        `);
        // Map to frontend expected format if needed, or just send
        res.json(audits.map(a => ({
            id: a.id,
            timestamp: a.timestamp,
            actorId: a.actor_id,
            actorName: a.actorName || 'Unknown User',
            actorRole: a.actor_role,
            action: a.action,
            details: a.details
        })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getStats = async (req, res) => {
    try {
        const user = req.user;
        const { range = '6months' } = req.query;

        let logsBaseQuery = 'SELECT * FROM logs';
        let logsParams = [];
        let studentsBaseQuery = 'SELECT COUNT(*) as count FROM users WHERE role = "STUDENT"';
        let studentsParams = [];

        if (user.role === 'FACULTY') {
            logsBaseQuery = `SELECT l.* FROM logs l JOIN students s ON l.student_id = s.user_id WHERE s.faculty_id = ?`;
            logsParams = [user.id];
            studentsBaseQuery = `SELECT COUNT(*) as count FROM students WHERE faculty_id = ?`;
            studentsParams = [user.id];
        } else if (user.role === 'HOD') {
            logsBaseQuery = `SELECT l.* FROM logs l JOIN students s ON l.student_id = s.user_id WHERE s.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)`;
            logsParams = [user.id];
            studentsBaseQuery = `SELECT COUNT(*) as count FROM students WHERE department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)`;
            studentsParams = [user.id];
        }

        // Parallelize queries for performance
        const [totalLogsResult] = await db.query(`SELECT COUNT(*) as count FROM (${logsBaseQuery}) as subset`, logsParams);
        const [statusCounts] = await db.query(`SELECT status, COUNT(*) as count FROM (${logsBaseQuery}) as subset GROUP BY status`, logsParams);
        const [deptCounts] = await db.query(`SELECT department, COUNT(*) as count FROM (${logsBaseQuery}) as subset GROUP BY department`, logsParams);
        const [studentCount] = await db.query(studentsBaseQuery, studentsParams);

        // Fetch Total Departments and Total Faculty
        const [totalDeptCount] = await db.query('SELECT COUNT(*) as count FROM departments');
        
        let facultyQuery = 'SELECT COUNT(*) as count FROM faculty';
        let facultyParams = [];
        
        if (user.role === 'HOD') {
            facultyQuery = 'SELECT COUNT(*) as count FROM faculty WHERE department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
            facultyParams = [user.id];
        }
        
        const [totalFacultyCount] = await db.query(facultyQuery, facultyParams);

        // Process status counts
        const statsByStatus = {
            APPROVED: 0,
            PENDING: 0,
            REJECTED: 0
        };

        statusCounts.forEach(row => {
            if (row.status === 'APPROVED') statsByStatus.APPROVED = row.count;
            else if (row.status === 'REJECTED') statsByStatus.REJECTED = row.count;
            else if (row.status.includes('PENDING')) statsByStatus.PENDING += row.count;
        });

        // Process department counts for charts
        const logsByDept = deptCounts.map(row => ({
            department: row.department,
            count: row.count
        }));

        // Fetch progress data based on range
        let interval = '6 MONTH';
        let dateFormat = '%b %Y';
        let dateCondition = `date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)`;

        switch (range) {
            case 'today':
                interval = '0 DAY';
                dateFormat = '%H:00';
                dateCondition = `DATE(date) = CURDATE()`;
                break;
            case 'month':
                interval = '1 MONTH';
                dateFormat = '%d %b';
                dateCondition = `date >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`;
                break;
            case 'year':
                interval = '1 YEAR';
                dateFormat = '%b %Y';
                dateCondition = `date >= DATE_SUB(NOW(), INTERVAL 1 YEAR)`;
                break;
            case '6months':
            default:
                interval = '6 MONTH';
                dateFormat = '%b %Y';
                dateCondition = `date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)`;
                break;
        }

        const [progressRows] = await db.query(`
            SELECT 
                DATE_FORMAT(date, ?) as label,
                department,
                COUNT(*) as count
            FROM logs
            WHERE ${dateCondition}
            GROUP BY label, department
            ORDER BY MIN(date)
        `, [dateFormat]);

        // Format progress data for Recharts (e.g., [{ label: 'Jan 2024', DeptA: 10, DeptB: 5 }])
        const progressMap = {};
        progressRows.forEach(row => {
            if (!progressMap[row.label]) {
                progressMap[row.label] = { label: row.label };
            }
            progressMap[row.label][row.department] = row.count;
        });
        const progressData = Object.values(progressMap);

        // Fetch all department names to ensure all show up in charts
        const [allDeptsResult] = await db.query('SELECT name FROM departments ORDER BY name ASC');
        const allDepartments = allDeptsResult.map(d => d.name);

        res.json({
            totalLogs: totalLogsResult[0].count,
            totalDepartments: totalDeptCount[0].count,
            totalFaculty: totalFacultyCount[0].count,
            statsByStatus,
            logsByDept,
            activeStudents: studentCount[0].count,
            progressData,
            allDepartments
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getDepartmentReport = async (req, res) => {
    try {
        const { dept, type } = req.query;
        const user = req.user;

        if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Only administrators can access reports' });
        }

        let query = '';
        let params = [];

        if (type === 'logs') {
            query = `
                SELECT l.*, u.name as studentName, s.student_id as registrationNo 
                FROM logs l 
                LEFT JOIN users u ON l.student_id = u.id 
                LEFT JOIN students s ON l.student_id = s.user_id 
                ${dept !== 'all' ? 'WHERE l.department = ?' : ''}
                ORDER BY l.date DESC
            `;
            if (dept !== 'all') params.push(dept);
        } else if (type === 'students') {
            query = `
                SELECT s.*, u.email, u.name as studentName, d.name as departmentName 
                FROM students s 
                JOIN users u ON s.user_id = u.id 
                LEFT JOIN departments d ON s.department_id = d.id
                ${dept !== 'all' ? 'WHERE d.name = ?' : ''}
            `;
            if (dept !== 'all') params.push(dept);
        } else if (type === 'faculty') {
            query = `
                SELECT f.*, u.email, u.name as facultyName, d.name as departmentName 
                FROM faculty f 
                JOIN users u ON f.user_id = u.id 
                LEFT JOIN departments d ON f.department_id = d.id
                ${dept !== 'all' ? 'WHERE d.name = ?' : ''}
            `;
            if (dept !== 'all') params.push(dept);
        } else {
            // All data - combined logs with student info
            query = `
                SELECT l.*, u.name as studentName, s.student_id as registrationNo, d.name as deptName
                FROM logs l 
                LEFT JOIN users u ON l.student_id = u.id
                LEFT JOIN students s ON l.student_id = s.user_id 
                LEFT JOIN departments d ON s.department_id = d.id
                ${dept !== 'all' ? 'WHERE l.department = ?' : ''}
                ORDER BY l.date DESC
            `;
            if (dept !== 'all') params.push(dept);
        }

        const [results] = await db.query(query, params);
        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getBackupData = async (req, res) => {
    try {
        const user = req.user;
        if (user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Only administrators can backup data' });
        }

        // Fetch logs as the primary backup data
        const [logs] = await db.query(`
            SELECT l.*, u.name as studentName, u.email as studentEmail
            FROM logs l
            JOIN users u ON l.student_id = u.id
            ORDER BY l.date DESC
        `);

        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
