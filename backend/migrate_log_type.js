const db = require('./db');

(async () => {
    try {
        console.log('Starting migration: Adding log_type to logs table...');
        
        const [columns] = await db.query("SHOW COLUMNS FROM logs LIKE 'log_type'");
        
        if (columns.length === 0) {
            console.log('Adding log_type column...');
            await db.query(`
                ALTER TABLE logs 
                ADD COLUMN log_type ENUM('LOG', 'SYNOPSIS', 'THESIS') DEFAULT 'LOG' AFTER organization_id
            `);
            console.log('log_type column added successfully.');
        } else {
            console.log('log_type column already exists.');
        }

        console.log('Migration completed.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
})();
