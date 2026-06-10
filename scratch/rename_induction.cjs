const db = require('../backend/db');

async function renameTerminology() {
    try {
        console.log('Starting terminology rename (Induction -> Orientation)...');
        
        // 1. Update Section names
        const [sectionResult] = await db.execute(
            "UPDATE log_sections SET name = REPLACE(name, 'Induction', 'Orientation') WHERE name LIKE '%Induction%'"
        );
        console.log(`Updated ${sectionResult.affectedRows} sections.`);

        // 2. Update Activity names
        const [activityResult] = await db.execute(
            "UPDATE log_activities SET name = REPLACE(name, 'induction', 'orientation') WHERE name LIKE '%induction%'"
        );
        console.log(`Updated ${activityResult.affectedRows} activities.`);
        
        process.exit(0);
    } catch (error) {
        console.error('Rename failed:', error);
        process.exit(1);
    }
}

renameTerminology();
