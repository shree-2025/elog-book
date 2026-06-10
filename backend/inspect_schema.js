const db = require('./db');

async function inspectSchema() {
    try {
        const [usersTable] = await db.query('SHOW CREATE TABLE users');
        console.log('--- users table ---');
        console.log(usersTable[0]['Create Table']);

        const [dmTable] = await db.query('SHOW CREATE TABLE department_members');
        console.log('\n--- department_members table ---');
        console.log(dmTable[0]['Create Table']);
    } catch (error) {
        console.error('Error inspecting schema:', error);
    } finally {
        process.exit(0);
    }
}

inspectSchema();
