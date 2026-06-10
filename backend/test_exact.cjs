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

        const query = `
        (
        SELECT CAST(l.id AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               CAST('LOG' AS CHAR) COLLATE utf8mb4_unicode_ci as entry_source, 
               CAST(l.log_type AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
               l.student_id, 
               l.activity_id,
               CAST(usr.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
               l.department_id, 
               CAST(l.date AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
               CAST(l.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
               CAST(l.title AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
               CAST(l.topic AS CHAR) COLLATE utf8mb4_unicode_ci as topic, 
               CAST(sub.name AS CHAR) COLLATE utf8mb4_unicode_ci as subject_name, 
               CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as department_name, 
               CAST(ls.name AS CHAR) COLLATE utf8mb4_unicode_ci as section_name, 
               CAST(la.name AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name_ref,
               CAST(usr.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
               CAST(stu.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
               CAST(dept2.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
               CAST(l.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
               l.approval_date, NULL as submission_date, 
               CAST(l.moderator AS CHAR) COLLATE utf8mb4_unicode_ci as moderator, 
               CAST(l.feedback AS CHAR) COLLATE utf8mb4_unicode_ci as feedback
        FROM logs l
        LEFT JOIN subjects sub ON l.subject_id = sub.id
        LEFT JOIN departments dept ON l.department_id = dept.id
        LEFT JOIN log_sections ls ON l.section_id = ls.id
        LEFT JOIN log_activities la ON l.activity_id = la.id
        LEFT JOIN users usr ON l.student_id = usr.id
        LEFT JOIN students stu ON l.student_id = stu.user_id
        LEFT JOIN departments dept2 ON stu.department_id = dept2.id
     WHERE l.student_id = 244) UNION ALL (
        SELECT CAST(CONCAT('L_', l.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               CAST('LECTURE' AS CHAR) COLLATE utf8mb4_unicode_ci as entry_source, 
               CAST('LOG' AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
               l.student_id, 
               l.activity_id,
               CAST(usr.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
               stu.department_id, 
               CAST(CONCAT(l.date, ' ', l.time) AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
               CAST(l.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
               CAST('Lecture Attend' AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
               CAST(l.topic AS CHAR) COLLATE utf8mb4_unicode_ci as topic,
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as subject_name, 
               CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as department_name, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as section_name, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name_ref,
               CAST(usr.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
               CAST(stu.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
               CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
               CAST(l.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
               l.approval_date, NULL as submission_date, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as moderator, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as feedback
        FROM lecture_attend_logs l
        JOIN users usr ON l.student_id = usr.id
        JOIN students stu ON l.student_id = stu.user_id
        JOIN departments dept ON stu.department_id = dept.id
     WHERE l.student_id = 244) ORDER BY date DESC
        `;
        
        console.log('Testing EXACT UNION query...');
        const [rows] = await db.query(query);
        console.log('EXACT UNION query success. Count:', rows.length);

    } catch (err) {
        console.error('EXACT QUERY FAILED:', err);
    }
    process.exit(0);
}

check();
