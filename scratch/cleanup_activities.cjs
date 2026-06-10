const db = require('../backend/db');

async function cleanup() {
    try {
        console.log('Starting cleanup of Induction Phase activities...');
        
        const [result] = await db.execute(
            'DELETE FROM log_activities WHERE name IN (?, ?)',
            ['PG Curriculum Scope & Syllabus', 'Academic Calendar']
        );
        
        console.log(`Successfully deleted ${result.affectedRows} activities.`);
        process.exit(0);
    } catch (error) {
        console.error('Cleanup failed:', error);
        process.exit(1);
    }
}

cleanup();
