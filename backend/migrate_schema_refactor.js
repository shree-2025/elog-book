const db = require('./db');

async function migrateSchema() {
    try {
        console.log('Starting schema migration...');

        // 1. Rename activity_type to title
        // In MySQL 8.0, we can use RENAME COLUMN. For older versions, we might need CHANGE.
        // Let's try CHANGE as it's more universal for older MySQL but requires re-specifying type.
        await db.query(`ALTER TABLE logs CHANGE COLUMN activity_type title VARCHAR(255)`);
        console.log('Column activity_type renamed to title.');

        // 2. Remove participation_level column
        await db.query(`ALTER TABLE logs DROP COLUMN participation_level`);
        console.log('Column participation_level removed.');

        console.log('Schema migration completed successfully.');
    } catch (error) {
        console.error('Schema migration failed:', error);
    } finally {
        process.exit(0);
    }
}

migrateSchema();
