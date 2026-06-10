const db = require('./db');

async function checkActivityTypes() {
    const [rows] = await db.query("SELECT DISTINCT activity_type, status, COUNT(*) as cnt FROM logs GROUP BY activity_type, status");
    console.table(rows);
    process.exit();
}

checkActivityTypes().catch(e => { console.error(e.message); process.exit(); });
