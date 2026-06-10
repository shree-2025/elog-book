const mysql = require('mysql2/promise');
require('dotenv').config();

async function addRemarksToClinicalTables() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    const tables = [
        'clinical_activity_logs',
        'lab_activity_logs',
        'field_work_logs',
        'health_camp_logs',
        'rotation_posting_logs',
        'drp_logs'
    ];

    try {
        for (const table of tables) {
            console.log(`Checking table: ${table}`);
            const [columns] = await connection.query(`SHOW COLUMNS FROM ${table} LIKE 'faculty_remarks'`);
            if (columns.length === 0) {
                console.log(`Adding faculty_remarks to ${table}...`);
                await connection.query(`ALTER TABLE ${table} ADD COLUMN faculty_remarks TEXT`);
                await connection.query(`ALTER TABLE ${table} ADD COLUMN approval_date DATETIME`);
                console.log(`Success.`);
            } else {
                console.log(`Column already exists in ${table}.`);
            }
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

addRemarksToClinicalTables();
