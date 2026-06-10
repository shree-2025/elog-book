const db = require('./db');

async function migrate() {
    console.log('Starting migration: Adding status to departments table...');
    try {
        // Add status column if it doesn't exist
        await db.query(`
            ALTER TABLE departments 
            ADD COLUMN status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE'
        `);
        console.log('status column added successfully.');
    } catch (error) {
        if (error.code === 'ER_DUP_COLUMN_NAME') {
            console.log('status column already exists, skipping.');
        } else {
            console.error('Migration failed:', error);
        }
    } finally {
        process.exit();
    }
}

migrate();
