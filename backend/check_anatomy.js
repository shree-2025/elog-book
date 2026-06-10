const db = require('./db');
async function check() {
    const [rows] = await db.query("SELECT id, name FROM departments WHERE name LIKE '%Anatomy%'");
    console.log("Anatomy info:", JSON.stringify(rows));
}
check().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
