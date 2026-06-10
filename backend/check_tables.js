const db = require('./db');

async function checkTables() {
    try {
        console.log('Checking tables...');
        const [tables] = await db.query('SHOW TABLES');
        console.log('Tables:', tables);

        const [columns] = await db.query('SHOW COLUMNS FROM logs');
        console.log('Logs Columns:', columns);

        const [count] = await db.query('SELECT count(*) as count FROM logs');
        console.log('Logs Count:', count);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkTables();
