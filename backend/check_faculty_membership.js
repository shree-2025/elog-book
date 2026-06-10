const db = require('./db');
async function check() {
    try {
        const [rows] = await db.query('SELECT * FROM department_members WHERE user_id = 58');
        console.log(JSON.stringify(rows, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
check();
