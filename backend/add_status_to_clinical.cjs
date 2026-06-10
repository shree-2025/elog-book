const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAndAddStatus() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    const tables = [
        'field_work_logs',
        'health_camp_logs',
        'clinical_activity_logs',
        'lab_activity_logs',
        'drp_logs'
    ];

    try {
        for (const table of tables) {
            console.log(`Checking table: ${table}`);
            const [columns] = await connection.query(`SHOW COLUMNS FROM ${table} LIKE 'status'`);
            if (columns.length === 0) {
                console.log(`Adding status to ${table}...`);
                await connection.query(`ALTER TABLE ${table} ADD COLUMN status VARCHAR(50) DEFAULT 'PENDING_FACULTY'`);
                console.log(`Success.`);
            } else {
                console.log(`Status already exists in ${table}.`);
            }
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

checkAndAddStatus();
