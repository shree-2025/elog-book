const db = require('./db');
async function checkSchema() {
    try {
        const [rows] = await db.query('SHOW CREATE TABLE notifications');
        console.log('Create table statement:');
        console.log(rows[0]['Create Table']);
    } catch (err) {
        console.error('Error fetching schema:', err);
    } finally {
        process.exit();
    }
}
checkSchema();
