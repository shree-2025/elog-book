const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

async function init() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating field_work_logs table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS field_work_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT NOT NULL,
                section_id INT NOT NULL,
                date DATE NOT NULL,
                topic VARCHAR(255) NOT NULL,
                case_description TEXT,
                moderator_id INT,
                status VARCHAR(50) DEFAULT 'pending_faculty',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id),
                FOREIGN KEY (moderator_id) REFERENCES users(id)
            )
        `);
        console.log('Table created successfully.');
    } catch (error) {
        console.error('Error creating table:', error);
    } finally {
        await connection.end();
    }
}

init();
