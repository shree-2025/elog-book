const db = require('./db');

async function check() {
    try {
        const [users] = await db.query('SELECT id, name, role FROM users WHERE name LIKE "%DEMO STUDENT 2%"');
        console.log('Demo Student 2:', JSON.stringify(users, null, 2));

        if (users.length > 0) {
            const studentId = users[0].id;
            const [membership] = await db.query(`
                SELECT dm.*, u.name as mentor_name 
                FROM department_members dm 
                LEFT JOIN users u ON dm.mentor_id = u.id 
                WHERE dm.user_id = ?
            `, [studentId]);
            console.log('Membership for Demo Student 2 (ID ' + studentId + '):', JSON.stringify(membership, null, 2));
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
