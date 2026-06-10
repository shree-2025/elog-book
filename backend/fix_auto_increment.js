const db = require('./db');
async function fixAutoIncrement() {
    try {
        console.log("Checking log_activities...");
        await db.query('ALTER TABLE log_activities MODIFY id INT AUTO_INCREMENT');
        console.log("log_activities AUTO_INCREMENT fixed!");
    } catch (e) { console.error("Could not fix log_activities:", e.message); }

    try {
        console.log("Checking log_sections...");
        await db.query('ALTER TABLE log_sections MODIFY id INT AUTO_INCREMENT');
        console.log("log_sections AUTO_INCREMENT fixed!");
    } catch (e) { console.error("Could not fix log_sections:", e.message); }
}
fixAutoIncrement().then(() => process.exit(0)).catch(() => process.exit(1));
