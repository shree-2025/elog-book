const db = require('./db');

async function check() {
    try {
        const [rows] = await db.query(`
            SELECT u.id, u.name, u.email, u.role, dm.department_id, dm.mentor_id, m.name as mentor_name
            FROM users u
            LEFT JOIN department_members dm ON u.id = dm.user_id
            LEFT JOIN users m ON dm.mentor_id = m.id
            WHERE u.role = 'STUDENT'
        `);
        console.log(JSON.stringify(rows, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
