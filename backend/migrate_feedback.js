const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../frontend/.env' });

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.VITE_DB_HOST || 'localhost',
        user: process.env.VITE_DB_USER || 'root',
        password: process.env.VITE_DB_PASSWORD || '',
        database: process.env.VITE_DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating trainee_feedback table...');

        await connection.execute(`
            CREATE TABLE IF NOT EXISTS trainee_feedback (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                years_using VARCHAR(50),
                useful_score INT,
                user_friendly_score INT,
                problem_1 TEXT,
                problem_2 TEXT,
                problem_3 TEXT,
                comments TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_feedback (user_id)
            )
        `);

        console.log('Table created successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
