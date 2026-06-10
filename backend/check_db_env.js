const db = require('./db');
async function checkDb() {
    try {
        const [rows] = await db.query('SELECT DATABASE() as current_db');
        console.log('Current Database:', rows[0].current_db);
        const [tables] = await db.query('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));
    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit();
    }
}
checkDb();
