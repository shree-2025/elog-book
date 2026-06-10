const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook',
        port: process.env.DB_PORT || 3306,
    });

    console.log('Connected to database.');

    try {
        console.log('Dropping old formative_assessment_logs table if exists...');
        await connection.query('DROP TABLE IF EXISTS formative_assessment_logs');

        console.log('Creating corrected formative_assessment_logs table...');
        await connection.query(`
            CREATE TABLE formative_assessment_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT,
                section_id INT,
                date DATE NOT NULL,
                topic VARCHAR(255),
                category VARCHAR(100),
                score INT,
                moderator_id INT,
                status VARCHAR(50) DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT,
                approval_date DATETIME,
                submission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (moderator_id) REFERENCES users(id) ON DELETE SET NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log('Table formative_assessment_logs created successfully.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
        console.log('Connection closed.');
    }
}

migrate();
