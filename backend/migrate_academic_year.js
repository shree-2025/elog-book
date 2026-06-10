const db = require('./db.js');

async function migrateDatabase() {
    try {
        console.log('Checking current schema of users table...');
        const [columns] = await db.query("SHOW COLUMNS FROM users WHERE Field = 'academic_year'");
        
        if (columns.length === 0) {
             console.log('academic_year column not found. Adding column...');
             await db.query(`ALTER TABLE users ADD COLUMN academic_year VARCHAR(50) DEFAULT NULL`);
             console.log('Successfully added academic_year to users table.');
        } else {
             console.log('academic_year column already exists.');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrateDatabase();
