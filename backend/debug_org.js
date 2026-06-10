const db = require('./db');

async function check() {
    try {
        const [rows] = await db.query('SELECT * FROM organizations');
        console.log('Organizations table contents:');
        console.log(JSON.stringify(rows, null, 2));
        
        const [cols] = await db.query('SHOW COLUMNS FROM organizations');
        console.log('\nOrganizations table columns:');
        cols.forEach(c => console.log(`  ${c.Field} (${c.Type}) ${c.Null === 'YES' ? 'NULL' : 'NOT NULL'} ${c.Default ? 'DEFAULT ' + c.Default : ''}`));
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}
check();
