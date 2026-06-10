const db = require('../db');

async function createTable() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS aetcom_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT,
                section_id INT,
                date DATE NOT NULL,
                time TIME DEFAULT '00:00:00',
                topic VARCHAR(255) NOT NULL,
                moderator_id INT,
                status ENUM('PENDING_FACULTY', 'PENDING_HOD', 'APPROVED', 'REJECTED') DEFAULT 'PENDING_FACULTY',
                faculty_remarks TEXT,
                approval_date DATETIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('Table aetcom_logs created successfully');
    } catch (err) {
        console.error('Error creating table:', err);
    } finally {
        process.exit();
    }
}

createTable();
