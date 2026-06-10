const db = require('./db');

async function debugData() {
    try {
        console.log('--- Database Audit ---');
        
        // Check logs for specific student (using name from screenshot if id unknown, but I saw id 79 earlier)
        const [logs] = await db.query("SELECT id, student_name, title, status, topic, setting, correlation, date FROM logs WHERE status = 'APPROVED' LIMIT 10");
        console.log('Approved Logs Found:', JSON.stringify(logs, null, 2));
        
        const [counts] = await db.query("SELECT title, status, COUNT(*) as count FROM logs GROUP BY title, status");
        console.log('Log Counts by Title/Status:', JSON.stringify(counts, null, 2));

    } catch (error) {
        console.error('Debug Error:', error);
    } finally {
        process.exit(0);
    }
}

debugData();
