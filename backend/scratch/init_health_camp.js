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
        console.log('Creating health_camp_logs table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS health_camp_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                activity_id INT NOT NULL,
                section_id INT NOT NULL,
                date DATE NOT NULL,
                duration VARCHAR(100),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                location VARCHAR(255),
                status VARCHAR(50) DEFAULT 'pending_faculty',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id)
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
