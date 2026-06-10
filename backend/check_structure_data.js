const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkStructure() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        const [rows] = await connection.execute('SELECT department_id, batch_id, count(*) as section_count FROM log_sections GROUP BY department_id, batch_id');
        console.log('Structure count by department and batch:');
        console.table(rows);

        const [batches] = await connection.execute('SELECT id, name FROM batches');
        console.log('Available batches:');
        console.table(batches);
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkStructure();
