const db = require('./db');

async function migrateActivityTypes() {
    try {
        console.log('Starting migration of activity_type column...');

        // 1. Change column type from ENUM to VARCHAR(255)
        await db.query(`ALTER TABLE logs MODIFY COLUMN activity_type VARCHAR(255)`);
        console.log('Column activity_type modified to VARCHAR(255).');

        // 2. Map existing logs to new descriptive titles
        
        // ECE Mapping (CLINICAL, "" -> Early Clinical Exposure)
        const [eceRes] = await db.query(`
            UPDATE logs 
            SET activity_type = 'Early Clinical Exposure' 
            WHERE activity_type = 'CLINICAL' OR activity_type = '' OR activity_type IS NULL
        `);
        console.log(`Updated ${eceRes.affectedRows} logs to 'Early Clinical Exposure'.`);

        // SDL Mapping (ACADEMIC -> Self-Directed Learning, Seminars, Projects, Quizzes)
        const [sdlRes] = await db.query(`
            UPDATE logs 
            SET activity_type = 'Self-Directed Learning, Seminars, Projects, Quizzes' 
            WHERE activity_type = 'ACADEMIC'
        `);
        console.log(`Updated ${sdlRes.affectedRows} logs to 'Self-Directed Learning, Seminars, Projects, Quizzes'.`);

        // Internal Assessment Mapping (PROCEDURAL -> Records of Internal Assessment)
        const [assessmentRes] = await db.query(`
            UPDATE logs 
            SET activity_type = 'Records of Internal Assessment' 
            WHERE activity_type = 'PROCEDURAL'
        `);
        console.log(`Updated ${assessmentRes.affectedRows} logs to 'Records of Internal Assessment'.`);

        // LAB Mapping (LAB -> Records of Internal Assessment or ECE? Lab usually goes to ECE or SDL depending on context, let's put it in assessment if it matches Procedural or ECE)
        const [labRes] = await db.query(`
            UPDATE logs 
            SET activity_type = 'Records of Internal Assessment' 
            WHERE activity_type = 'LAB'
        `);
        console.log(`Updated ${labRes.affectedRows} logs to 'Records of Internal Assessment'.`);

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        process.exit(0);
    }
}

migrateActivityTypes();
