const db = require('../db');

async function fix() {
    try {
        await db.query('ALTER TABLE aetcom_logs ADD COLUMN IF NOT EXISTS section_id INT AFTER activity_id');
        console.log('Column section_id added to aetcom_logs');
    } catch (err) {
        // If IF NOT EXISTS is not supported by this MySQL version, it might error if already exists
        console.log('Note: If column already exists, this might error. Error:', err.message);
    } finally {
        process.exit();
    }
}

fix();
