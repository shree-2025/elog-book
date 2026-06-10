const db = require('./db');

async function migrate() {
    try {
        console.log('Starting migration: Adding OTP columns to users table...');

        // Add reset_otp column
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS reset_otp VARCHAR(6) DEFAULT NULL,
            ADD COLUMN IF NOT EXISTS reset_otp_expiry DATETIME DEFAULT NULL
        `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
