const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function createCasePresentationTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating case_presentation_logs table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS case_presentation_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT NULL,
                date DATE NOT NULL,
                time TIME NOT NULL,
                patient_id VARCHAR(100) NOT NULL,
                diagnosis VARCHAR(500) NOT NULL,
                presented_attended ENUM('Presented', 'Attended') NOT NULL,
                moderator_id INT NULL,
                status ENUM('PENDING_FACULTY', 'PENDING_HOD', 'APPROVED', 'REJECTED') DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT NULL,
                approval_date DATETIME NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX (student_id),
                INDEX (activity_id),
                INDEX (moderator_id)
            )
        `);
        
        console.log('Success!');
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

createCasePresentationTable();
