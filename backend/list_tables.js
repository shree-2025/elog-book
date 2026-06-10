const db = require('./db');

async function listTables() {
    try {
        const [rows] = await db.query('SHOW TABLES');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error listing tables:', error);
        process.exit(1);
    }
}

listTables();
