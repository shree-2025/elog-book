const db = require('./db');

async function migrate() {
    try {
        await db.query('ALTER TABLE organizations ADD COLUMN logo_url VARCHAR(255) AFTER address');
        console.log('Successfully added logo_url to organizations table');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
