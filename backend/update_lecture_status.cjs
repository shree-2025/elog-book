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

        console.log('Updating lecture_attend_logs status...');
        await db.query(`
            ALTER TABLE lecture_attend_logs 
            MODIFY COLUMN status ENUM('PENDING_FACULTY', 'PENDING_HOD', 'APPROVED', 'REJECTED') 
            DEFAULT 'PENDING_FACULTY'
        `);
        
        console.log('Success!');
    } catch (err) {
        console.error(err);
    }
    process.exit(0);
}

run();
