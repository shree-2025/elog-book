const db = require('./db');

async function getForeignKeys() {
    const tables = ['users', 'students', 'faculty', 'departments', 'organizations', 'logs'];
    for (const table of tables) {
        try {
            const [rows] = await db.query(`SHOW CREATE TABLE ${table}`);
            console.log(`\n--- CREATE TABLE ${table} ---`);
            console.log(rows[0]['Create Table']);
        } catch (err) {
            console.error(`Error fetching schema for ${table}:`, err.message);
        }
    }
    process.exit();
}

getForeignKeys();
