const mysql = require('mysql2/promise');
require('dotenv').config();

async function createWorkshopTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS workshop_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT NULL,
                date DATE NOT NULL,
                time TIME NOT NULL,
                workshop_type VARCHAR(255) NOT NULL,
                topic VARCHAR(500) NOT NULL,
                certificate_path VARCHAR(500) NULL,
                status ENUM('PENDING_FACULTY', 'PENDING_HOD', 'APPROVED', 'REJECTED') DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT NULL,
                approval_date DATETIME NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX (student_id),
                INDEX (activity_id)
            )
        `);
        console.log('Success: workshop_logs table created!');
    } catch (error) {
        console.error('Error creating workshop table:', error);
    } finally {
        await connection.end();
    }
}

createWorkshopTable();
