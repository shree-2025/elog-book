const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
    try {
        const db = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook'
        });

        const user = { role: 'STUDENT', id: 244 };
        
        const buildQuery = (tableName, prefix) => `
            SELECT CAST(CONCAT('${prefix}_', l.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
                   CAST('LOG' AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
                   l.student_id, 
                   l.activity_id,
                   la.section_id,
                   CAST(u.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
                   s.department_id, 
                   CAST(CONCAT(l.date, ' ', l.time) AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
                   CAST(l.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
                   CAST(CASE WHEN '${prefix}' = 'L' THEN 'Lecture Attend' ELSE 'Guest Lecture' END AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
                   l.topic,
                   CAST(${prefix === 'GL' ? 'l.guest_name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_name,
                   CAST(${prefix === 'GL' ? 'l.guest_details' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_details,
                   CAST(u.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
                   CAST(s.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
                   CAST(d.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
                   CAST(l.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
                   l.approval_date
            FROM ${tableName} l
            JOIN users u ON l.student_id = u.id
            JOIN students s ON l.student_id = s.user_id
            JOIN departments d ON s.department_id = d.id
            LEFT JOIN log_activities la ON l.activity_id = la.id
        `;

        let lectureQuery = buildQuery('lecture_attend_logs', 'L');
        let guestQuery = buildQuery('guest_lecture_logs', 'GL');

        let filters = ['l.student_id = ?'];
        let queryParams = [user.id];

        const whereClause = ' WHERE ' + filters.join(' AND ');
        const finalQuery = `(${lectureQuery} ${whereClause}) UNION ALL (${guestQuery} ${whereClause}) ORDER BY date DESC`;

        console.log('Testing academic UNION query...');
        const [rows] = await db.query(finalQuery, [...queryParams, ...queryParams]);
        console.log('Success! Rows:', rows.length);

    } catch (err) {
        console.error('ACADEMIC UNION FAILED:', err);
    }
    process.exit(0);
}

check();
