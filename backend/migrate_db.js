const db = require('./db');

async function migrate() {
    try {
        console.log('Migrating "logs" table: Adding "end_date"...');
        const [logsCols] = await db.query('DESCRIBE logs');
        const hasEndDate = logsCols.some(c => c.Field === 'end_date');
        if (!hasEndDate) {
            await db.query('ALTER TABLE logs ADD COLUMN end_date TIMESTAMP NULL AFTER date');
            console.log('Column "end_date" added to logs.');
        } else {
            console.log('Column "end_date" already exists in logs.');
        }

        console.log('Syncing "notifications" table schema...');
        const [notifCols] = await db.query('DESCRIBE notifications');
        
        // 1. Rename recipient_id to user_id (to match controller but we will use recipient_id locally if we want)
        // Actually, let's just make it 'user_id' because the backend was already expecting that in the query.
        const hasRecipientId = notifCols.some(c => c.Field === 'recipient_id');
        if (hasRecipientId) {
            await db.query('ALTER TABLE notifications CHANGE COLUMN recipient_id user_id INT NOT NULL');
            console.log('Renamed recipient_id to user_id in notifications.');
        }

        // 2. Ensure "message" column exists (rename "body" to "message")
        const hasBody = notifCols.some(c => c.Field === 'body');
        if (hasBody) {
            await db.query('ALTER TABLE notifications CHANGE COLUMN body message TEXT');
            console.log('Renamed body to message in notifications.');
        }

        // 3. Ensure "type" column is correct (enum)
        const hasType = notifCols.some(c => c.Field === 'type');
        if (!hasType) {
            await db.query("ALTER TABLE notifications ADD COLUMN type ENUM('INFO', 'SUCCESS', 'ALERT', 'WARNING') DEFAULT 'INFO' AFTER user_id");
            console.log('Added type column to notifications.');
        }

        console.log('Database synchronization complete.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        process.exit();
    }
}

migrate();
