const db = require('./db');

async function verifyFinal() {
    try {
        console.log('--- Final Verification ---');
        
        // 1. Check Table Schema
        const [schema] = await db.query("DESCRIBE logs");
        const activityTypeCol = schema.find(c => c.Field === 'activity_type');
        console.log(`Column activity_type type: ${activityTypeCol.Type}`);

        // 2. Check Existing Data Mapping
        const [counts] = await db.query("SELECT activity_type, COUNT(*) as cnt FROM logs GROUP BY activity_type");
        console.log('Current activity types in database:');
        console.table(counts);

        // 3. Verify specific mappings
        const [approved] = await db.query("SELECT id, activity_type, status FROM logs WHERE status='APPROVED' LIMIT 5");
        console.log('Sample Approved Logs:');
        console.table(approved);

    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        process.exit(0);
    }
}

verifyFinal();
