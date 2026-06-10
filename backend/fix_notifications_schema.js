const db = require('./db');
async function fixSchema() {
    try {
        console.log('Adding "type" column to notifications table...');
        await db.query(`
            ALTER TABLE notifications 
            ADD COLUMN type ENUM('INFO', 'SUCCESS', 'ALERT', 'WARNING') DEFAULT 'INFO' 
            AFTER organization_id;
        `);
        console.log('Column "type" added successfully.');
    } catch (err) {
        console.error('Error fixing schema:', err);
    } finally {
        process.exit();
    }
}
fixSchema();
