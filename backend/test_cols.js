const db = require('./db');
async function testQuery() {
    try {
        const [rows, fields] = await db.query('SELECT * FROM notifications LIMIT 1');
        console.log('Columns found:', fields.map(f => f.name));
    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit();
    }
}
testQuery();
