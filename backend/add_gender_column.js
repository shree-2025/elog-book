const db = require('./db');

async function addGenderColumn() {
    try {
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN gender ENUM('Male', 'Female', 'Other') AFTER academic_year;
        `);
        console.log('Gender column added successfully.');
    } catch (error) {
        if (error.code === 'ER_DUP_COLUMN_NAME') {
            console.log('Gender column already exists.');
        } else {
            console.error('Error adding gender column:', error);
        }
    } finally {
        process.exit(0);
    }
}

addGenderColumn();
