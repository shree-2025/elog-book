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

        const fullQuery = `
        (
        SELECT CAST(l.id AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               l.student_id, 
               l.activity_id
        FROM logs l
        WHERE l.student_id = 244
        )
        UNION ALL
        (
        SELECT CAST(CONCAT('L_', l.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               l.student_id, 
               l.activity_id
        FROM lecture_attend_logs l
        WHERE l.student_id = 244
        )
        ORDER BY id DESC
        `;
        
        console.log('Testing full UNION query...');
        const [rows] = await db.query(fullQuery);
        console.log('Full UNION query success. Count:', rows.length);

    } catch (err) {
        console.error('FULL QUERY FAILED:', err);
    }
    process.exit(0);
}

check();
