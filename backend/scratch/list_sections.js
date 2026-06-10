const db = require('../db');
async function run() {
    try {
        const [sections] = await db.query("SELECT * FROM log_sections");
        console.log(JSON.stringify(sections));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
run();
