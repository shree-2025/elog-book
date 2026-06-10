const db = require('./db');
async function check() {
    const [users] = await db.query("SELECT id, name FROM users WHERE name LIKE '%imran%'");
    if (users.length === 0) { console.log("No imran found"); return; }
    
    for (const u of users) {
        const [student] = await db.query("SELECT department_id FROM students WHERE user_id = ?", [u.id]);
        console.log(`User: ${u.name}, ID: ${u.id}, Dept ID: ${student[0]?.department_id}`);
    }
}
check().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
