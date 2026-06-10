const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        console.log('Making batch_id nullable in log_sections...');
        await connection.execute('ALTER TABLE log_sections MODIFY batch_id INT NULL');
        console.log('Success!');
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

migrate();
