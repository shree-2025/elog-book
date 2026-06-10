const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
    try {
        const db = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook'
        });

        console.log('Adding activity_id column...');
        await db.query('ALTER TABLE lecture_attend_logs ADD COLUMN activity_id INT NULL AFTER student_id');
        
        console.log('Updating activity_id to 949...');
        await db.query('UPDATE lecture_attend_logs SET activity_id = 949 WHERE activity_id IS NULL');
        
        console.log('Success!');
    } catch (err) {
        console.error(err);
    }
    process.exit(0);
}

run();
