const db = require('./db');

async function checkData() {
    try {
        const [hods] = await db.query("SELECT u.name FROM users u JOIN department_members dm ON u.id = dm.user_id WHERE dm.member_role = 'HOD'");
        console.log('HODs:', hods);

        const [mentors] = await db.query("SELECT mentor_id, COUNT(*) as count FROM department_members GROUP BY mentor_id");
        console.log('Mentor ID Counts:', mentors);

        const [users] = await db.query("SELECT id, name, created_at FROM users LIMIT 5");
        console.log('Users created_at sample:', users);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkData();
