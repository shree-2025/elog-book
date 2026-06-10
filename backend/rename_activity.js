const db = require('./db');

async function renameActivity() {
    try {
        const [result] = await db.query(
            "UPDATE log_activities SET name = 'Departmental Meeting' WHERE name = 'Ethical Good Clinical Practices'"
        );
        console.log('Updated rows:', result.affectedRows);
        if (result.affectedRows === 0) {
            console.log('No rows found - checking existing names...');
            const [rows] = await db.query("SELECT id, name FROM log_activities WHERE name LIKE '%thical%' OR name LIKE '%linical%'");
            console.log('Matching rows:', rows);
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        process.exit(0);
    }
}

renameActivity();
