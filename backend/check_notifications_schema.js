const db = require('./db');
async function checkSchema() {
    try {
        const [rows] = await db.query('DESCRIBE notifications');
        console.log('Schema for notifications:');
        console.table(rows);
    } catch (err) {
        console.error('Error fetching schema:', err);
    } finally {
        process.exit();
    }
}
checkSchema();
