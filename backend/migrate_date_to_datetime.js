const db = require('./db');

async function migrate() {
    try {
        console.log('Starting migration to change logs.date from DATE to DATETIME...');
        
        // Check current column type
        const [columns] = await db.query("SHOW COLUMNS FROM logs LIKE 'date'");
        console.log('Current column info:', columns[0]);

        if (columns[0].Type.toLowerCase() === 'date') {
            await db.query("ALTER TABLE logs MODIFY COLUMN date DATETIME DEFAULT NULL");
            console.log('Successfully changed logs.date to DATETIME');
        } else {
            console.log('Column is already DATETIME or another type:', columns[0].Type);
        }

        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
