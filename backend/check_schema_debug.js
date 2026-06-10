const db = require('./db');

async function checkSchema() {
    try {
        console.log('--- Organizations Table ---');
        const [orgCols] = await db.query('SHOW COLUMNS FROM organizations');
        console.log(JSON.stringify(orgCols, null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSchema();
