const db = require('./db');

async function checkColumns() {
    try {
        const [columns] = await db.query('SHOW COLUMNS FROM logs');
        console.log('Columns in logs table:');
        console.table(columns);
    } catch (error) {
        console.error('Error checking columns:', error);
    } finally {
        process.exit(0);
    }
}

checkColumns();
