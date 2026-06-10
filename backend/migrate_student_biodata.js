const db = require('./db');

async function migrate() {
    console.log('Starting migration: Add student bio-data fields...');
    
    const alterQuery = `
        ALTER TABLE students 
        ADD COLUMN IF NOT EXISTS date_of_birth DATE NULL,
        ADD COLUMN IF NOT EXISTS mbbs_year_of_passing VARCHAR(10) NULL,
        ADD COLUMN IF NOT EXISTS mbbs_college VARCHAR(255) NULL,
        ADD COLUMN IF NOT EXISTS mbbs_university VARCHAR(255) NULL,
        ADD COLUMN IF NOT EXISTS medical_registration_no VARCHAR(100) NULL,
        ADD COLUMN IF NOT EXISTS permanent_address TEXT NULL,
        ADD COLUMN IF NOT EXISTS mobile_no VARCHAR(20) NULL,
        ADD COLUMN IF NOT EXISTS date_of_joining_pg DATE NULL,
        ADD COLUMN IF NOT EXISTS profile_photo VARCHAR(255) NULL;
    `;

    try {
        await db.query(alterQuery);
        console.log('Migration successful: Bio-data fields added to students table.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
