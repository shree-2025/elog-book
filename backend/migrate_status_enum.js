const db = require('./db');

async function migrate() {
    console.log('Starting status enum migration...');
    try {
        // Expand the ENUM to include INACTIVE and DELETED
        await db.query(`
            ALTER TABLE users 
            MODIFY COLUMN status ENUM('ACTIVE', 'INACTIVE', 'DELETED') 
            DEFAULT 'ACTIVE'
        `);
        console.log('Migration successful: status enum updated.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        process.exit();
    }
}

migrate();
