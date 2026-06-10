const db = require('./db');

async function checkSchema() {
    try {
        const [logsCols] = await db.query('SHOW COLUMNS FROM logs');
        console.log('Logs columns:', logsCols.map(c => c.Field));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
checkSchema();
