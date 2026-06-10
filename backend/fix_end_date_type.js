const db = require('./db');

async function migrate() {
    try {
        console.log('Changing end_date column type to VARCHAR(255)...');
        await db.query('ALTER TABLE logs MODIFY COLUMN end_date VARCHAR(255) NULL DEFAULT NULL');
        console.log('Successfully updated end_date column type.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
