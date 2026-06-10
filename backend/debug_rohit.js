const db = require('./db');

async function debugRohit() {
    try {
        const [users] = await db.query("SELECT id, name FROM users WHERE name LIKE '%ROHIT%'");
        console.log('Matching Users:', JSON.stringify(users, null, 2));

        if (users.length > 0) {
            const rohitId = users[0].id;
            const [logs] = await db.query("SELECT id, title, status, topic, setting, correlation FROM logs WHERE student_id = ?", [rohitId]);
            console.log(`Logs for ROHIT (ID ${rohitId}):`, JSON.stringify(logs, null, 2));
        }
    } catch (error) {
        console.error(error);
    } finally {
        process.exit(0);
    }
}

debugRohit();
