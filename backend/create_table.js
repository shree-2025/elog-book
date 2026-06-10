const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    console.log('Updating formative_assessment_logs table...');

    try {
        // Drop existing table to start fresh with new columns
        await connection.execute('DROP TABLE IF EXISTS formative_assessment_logs');

        // Create new table with 6 terms columns
        await connection.execute(`
            CREATE TABLE formative_assessment_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                log_id INT NOT NULL,
                skill_name VARCHAR(255) NOT NULL,
                grade_t1 VARCHAR(50) DEFAULT '-',
                grade_t2 VARCHAR(50) DEFAULT '-',
                grade_t3 VARCHAR(50) DEFAULT '-',
                grade_t4 VARCHAR(50) DEFAULT '-',
                grade_t5 VARCHAR(50) DEFAULT '-',
                grade_t6 VARCHAR(50) DEFAULT '-',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (log_id) REFERENCES logs(id) ON DELETE CASCADE
            )
        `);

        console.log('Table formative_assessment_logs recreated successfully with term columns');
    } catch (err) {
        console.error('Error updating table:', err);
    } finally {
        await connection.end();
    }
}

updateTable();
