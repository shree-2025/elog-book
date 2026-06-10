const db = require('./db');

async function checkDataConsistency() {
    try {
        console.log('--- Departments ---');
        const [depts] = await db.query("SELECT * FROM departments");
        console.table(depts);

        console.log('\n--- HOD Assignments ---');
        const [hods] = await db.query(`
            SELECT d.name as dept_name, u.name as hod_name, dm.member_role 
            FROM department_members dm
            JOIN departments d ON dm.department_id = d.id
            JOIN users u ON dm.user_id = u.id
            WHERE dm.member_role = 'HOD'
        `);
        console.table(hods);

        console.log('\n--- Student Assignments (First 10) ---');
        const [students] = await db.query(`
            SELECT u.id, u.name, u.role, dm.department_id, d.name as dept_name, m.name as mentor_name
            FROM users u
            JOIN department_members dm ON u.id = dm.user_id
            JOIN departments d ON dm.department_id = d.id
            LEFT JOIN users m ON dm.mentor_id = m.id
            WHERE u.role = 'STUDENT'
            LIMIT 10
        `);
        console.table(students);

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkDataConsistency();
