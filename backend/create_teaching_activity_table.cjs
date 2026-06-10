const mysql = require('mysql2/promise');
require('dotenv').config();

async function createTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating teaching_activity_logs table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS teaching_activity_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT NULL,
                date DATE NOT NULL,
                time TIME NOT NULL,
                topic VARCHAR(500) NOT NULL,
                attended_by VARCHAR(255) NULL,
                status ENUM('PENDING_FACULTY', 'PENDING_HOD', 'APPROVED', 'REJECTED') DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT NULL,
                approval_date DATETIME NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX (student_id),
                INDEX (activity_id)
            )
        `);
        
        console.log('Success!');
    } catch (err) {
        console.error(err);
    }
    process.exit(0);
}

createTable();
