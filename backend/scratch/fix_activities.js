const db = require('../db');

async function run() {
    try {
        console.log('Starting database update for AETCOM and Assessment categories...');

        // 1. Update AETCOM and MANAGEMENT category
        const [aResult] = await db.query(
            "UPDATE log_activities SET category = 'GENERIC' WHERE (name LIKE '%AETCOM%' OR name LIKE '%MANAGEMENT%') AND category = 'APPRAISAL'"
        );
        console.log(`Updated ${aResult.affectedRows} AETCOM/MANAGEMENT activities.`);

        // 2. Update Formative Assessments category
        const [fResult] = await db.query(
            "UPDATE log_activities SET category = 'FORMATIVE' WHERE name LIKE '%Formative Assessments%' AND category = 'APPRAISAL'"
        );
        console.log(`Updated ${fResult.affectedRows} Formative Assessment activities.`);

        // 3. Update Terminal Exam category
        const [tResult] = await db.query(
            "UPDATE log_activities SET category = 'TERMINAL' WHERE name LIKE '%Terminal Exam%' AND (category = 'GENERIC' OR category = 'APPRAISAL' OR category IS NULL)"
        );
        console.log(`Updated ${tResult.affectedRows} Terminal Exam activities.`);

        console.log('Database update complete.');
    } catch (e) {
        console.error('Error updating database:', e);
    } finally {
        process.exit();
    }
}

run();
