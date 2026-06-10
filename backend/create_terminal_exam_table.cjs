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
        console.log('Creating terminal_exam_logs table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS terminal_exam_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT,
                date DATE NOT NULL,
                exam_number INT NOT NULL,
                file_path VARCHAR(255),
                status VARCHAR(50) DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT,
                approval_date DATETIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log('Table terminal_exam_logs created successfully.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
        console.log('Connection closed.');
    }
}

migrate();
