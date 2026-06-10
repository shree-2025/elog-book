const db = require('./db');

async function run() {
    try {
        console.log('--- HOD Check ---');
        const [hods] = await db.query(`
            SELECT u.id, u.name, u.role, dm.member_role, dm.department_id 
            FROM users u 
            JOIN department_members dm ON u.id = dm.user_id 
            WHERE u.role = 'HOD' OR dm.member_role = 'HOD'
        `);
        console.table(hods);

        console.log('\n--- Logs Check ---');
        const [logs] = await db.query(`
            SELECT id, student_name, student_id, status FROM logs LIMIT 5
        `);
        console.table(logs);
    } catch (e) {
        console.error(e);
    } finally {
        await db.pool.end();
        process.exit(0);
    }
}

run();
