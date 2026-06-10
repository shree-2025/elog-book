const db = require('./config/db');

async function migrate() {
    try {
        console.log('Checking if section_id exists in logs...');
        const [cols] = await db.query('SHOW COLUMNS FROM logs');
        const colNames = cols.map(c => c.Field);
        
        if (!colNames.includes('section_id')) {
            console.log('Adding section_id to logs...');
            await db.query('ALTER TABLE logs ADD COLUMN section_id INT DEFAULT NULL');
        } else {
            console.log('section_id already exists.');
        }

        if (!colNames.includes('activity_id')) {
            console.log('Adding activity_id to logs...');
            await db.query('ALTER TABLE logs ADD COLUMN activity_id INT DEFAULT NULL');
        } else {
            console.log('activity_id already exists.');
        }

        console.log('Migration complete! logs table now properly supports dynamic log structure.');
    } catch (err) {
        console.error('Migration failed:', err);
    }
}

migrate().then(() => process.exit(0)).catch(() => process.exit(1));
