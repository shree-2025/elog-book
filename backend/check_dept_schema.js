const db = require('./db');

async function checkDeptSchema() {
    try {
        const [columns] = await db.query('SHOW COLUMNS FROM department_members');
        console.log('Columns in department_members table:');
        console.table(columns);
    } catch (error) {
        console.error('Error checking dept columns:', error);
    } finally {
        process.exit(0);
    }
}

checkDeptSchema();
