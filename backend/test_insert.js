const db = require('./db');

async function testInsert() {
    let sectionId = 1, name = "Thesis", description = null, competencyId = undefined, requiresEvidence = true, maxEntries = 0, displayOrder = 0, status = "ACTIVE";
    let params = [sectionId || null, name || '', description || null, competencyId || null, requiresEvidence ? 1 : 0, maxEntries || 0, displayOrder || 0, status || 'ACTIVE'];
    
    console.log("Params:", params);
    try {
        const [result] = await db.execute(
            `INSERT INTO log_activities (section_id, name, description, competency_id, requires_evidence, max_entries, display_order, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            params
        );
        console.log("Insert success!", result.insertId);
    } catch (e) {
        console.error("Insert fail:", e);
    }
}
testInsert().then(() => process.exit(0)).catch(() => process.exit(1));
