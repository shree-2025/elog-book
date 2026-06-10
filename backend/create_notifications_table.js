const db = require('./db');

async function createNotificationsTable() {
    try {
        const sql = `
        CREATE TABLE IF NOT EXISTS notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            organization_id INT DEFAULT 1,
            type ENUM('INFO', 'SUCCESS', 'ALERT', 'WARNING') DEFAULT 'INFO',
            message TEXT NOT NULL,
            is_read BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        `;
        await db.query(sql);
        console.log('Notifications table created successfully');
    } catch (err) {
        console.error('Error creating notifications table:', err);
    } finally {
        process.exit();
    }
}

createNotificationsTable();
