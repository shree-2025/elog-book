const db = require('./db');
async function migrate() {
    try {
        const [rows] = await db.query("UPDATE log_sections SET department_id = 3 WHERE department_id = 1");
        console.log(`Migrated ${rows.affectedRows} sections to Anatomy (ID 3)`);
        
        const [depts] = await db.query("SELECT id, name FROM departments");
        console.log("Current departments:", JSON.stringify(depts));
    } catch (err) {
        console.error("Migration failed:", err);
    }
}
migrate().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
