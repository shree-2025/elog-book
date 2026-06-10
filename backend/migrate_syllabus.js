const db = require('./db');

async function migrate() {
    try {
        console.log('Adding syllabus_items to log_activities...');
        await db.query('ALTER TABLE log_activities ADD COLUMN syllabus_items TEXT AFTER status');
        console.log('Migration successful.');
        process.exit(0);
    } catch (err) {
        if (err.code === 'ER_DUP_COLUMN_NAME') {
            console.log('Column already exists.');
            process.exit(0);
        }
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
