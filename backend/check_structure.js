const db = require('./db');
async function check() {
    const [sections] = await db.query("SELECT * FROM log_sections");
    console.log("Sections count:", sections.length);
    console.log("Sections:", JSON.stringify(sections, null, 2));
    
    const [activities] = await db.query("SELECT * FROM log_activities");
    console.log("Activities count:", activities.length);
}
check().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
