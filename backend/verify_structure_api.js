const mysql = require('mysql2/promise');
require('dotenv').config();

async function verify() {
    try {
        console.log('Verifying logbook structure data in DB...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
        });

        // Check if batch_id is indeed nullable
        const [columns] = await connection.execute('SHOW COLUMNS FROM log_sections LIKE "batch_id"');
        console.log('Column "batch_id" status:', columns[0].Null === 'YES' ? 'NULLABLE (Success)' : 'NOT NULLABLE (Fail)');

        // Check if there are any sections with NULL batch_id (new model)
        const [nullBatchSections] = await connection.execute('SELECT COUNT(*) as count FROM log_sections WHERE batch_id IS NULL');
        console.log('Sections with NULL batch_id:', nullBatchSections[0].count);

        // Check if we can still fetch sections for a department without filtering by batch
        const departmentId = 6; // MEDICINE
        const [deptSections] = await connection.execute('SELECT COUNT(*) as count FROM log_sections WHERE department_id = ? AND status = "ACTIVE"', [departmentId]);
        console.log(`Total active sections for department ${departmentId}: ${deptSections[0].count}`);

        await connection.end();
        console.log('Verification script completed.');
    } catch (err) {
        console.error('Verification failed:', err);
    }
}

verify();
