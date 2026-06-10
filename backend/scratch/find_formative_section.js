const db = require('../db');
async function run() {
    try {
        const [r] = await db.query("SELECT id, name FROM log_sections WHERE name LIKE '%Formative%' OR name LIKE '%Assessment%'");
        console.log(r);
    } finally {
        process.exit();
    }
}
run();
