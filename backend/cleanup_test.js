const mysql = require('mysql2/promise');
require('dotenv').config();

async function cleanup() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        await connection.execute('UPDATE log_sections SET status = "ACTIVE" WHERE department_id = 6');
        await connection.execute('UPDATE log_activities SET status = "ACTIVE" WHERE section_id IN (SELECT id FROM log_sections WHERE department_id = 6)');
        console.log('Reset Dept 6 items to ACTIVE.');
    } catch (error) {
        console.error('Cleanup failed:', error);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

cleanup();
