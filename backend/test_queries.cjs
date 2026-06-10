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

        const logsQuery = `
        SELECT l.id, l.student_id, l.activity_id
        FROM logs l
        LIMIT 1
        `;
        
        console.log('Testing logs query...');
        const [rows1] = await db.query(logsQuery);
        console.log('Logs query success');

        const lectureQuery = `
        SELECT l.id, l.student_id, l.activity_id
        FROM lecture_attend_logs l
        LIMIT 1
        `;
        
        console.log('Testing lecture query...');
        const [rows2] = await db.query(lectureQuery);
        console.log('Lecture query success');

    } catch (err) {
        console.error('QUERY FAILED:', err);
    }
    process.exit(0);
}

check();
