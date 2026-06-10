const db = require('./db');

async function checkUsersSchema() {
    try {
        const [columns] = await db.query('SHOW COLUMNS FROM users');
        console.log('Columns in users table:');
        console.table(columns);
    } catch (error) {
        console.error('Error checking users columns:', error);
    } finally {
        process.exit(0);
    }
}

checkUsersSchema();
