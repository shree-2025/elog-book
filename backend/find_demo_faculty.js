const db = require('./db');

async function check() {
    try {
        const [users] = await db.query('SELECT id, name, role FROM users WHERE name LIKE "%DEMO FACULTY%"');
        console.log('Demo Faculty:', JSON.stringify(users, null, 2));

        if (users.length > 0) {
            const facultyId = users[0].id;
            const [assignments] = await db.query(`
                SELECT dm.*, u.name as student_name 
                FROM department_members dm 
                JOIN users u ON dm.user_id = u.id 
                WHERE dm.mentor_id = ?
            `, [facultyId]);
            console.log('Assignments for Demo Faculty (ID ' + facultyId + '):', JSON.stringify(assignments, null, 2));
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
