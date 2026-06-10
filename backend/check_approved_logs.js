const db = require('./db');

async function checkLogs() {
    const [rows] = await db.query(`
        SELECT l.id, l.activityType, l.status, l.topic, u.name as student_name
        FROM logs l
        JOIN users u ON l.user_id = u.id
        WHERE l.status = 'APPROVED'
        ORDER BY l.created_at DESC
        LIMIT 20
    `);
    console.log('APPROVED Logs:');
    console.table(rows);
    process.exit();
}

checkLogs().catch(e => { console.error(e); process.exit(); });
