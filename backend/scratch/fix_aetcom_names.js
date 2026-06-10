const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixAetcomStructure() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('Starting AETCOM structure cleanup...');

        // 1. Find all "MANAGEMENT SKILLS" activities
        const [mgmtActivities] = await connection.execute(
            'SELECT id FROM log_activities WHERE name = ?',
            ['MANAGEMENT SKILLS']
        );

        if (mgmtActivities.length > 0) {
            console.log(`Found ${mgmtActivities.length} MANAGEMENT SKILLS activities.`);
            
            for (const activity of mgmtActivities) {
                // Find "AETCOM SKILLS" in the same section to move logs to
                // First get the section_id of this management skill
                const [details] = await connection.execute(
                    'SELECT section_id FROM log_activities WHERE id = ?',
                    [activity.id]
                );
                const sectionId = details[0].section_id;

                const [aetcomTarget] = await connection.execute(
                    'SELECT id FROM log_activities WHERE section_id = ? AND (name = ? OR name = ?)',
                    [sectionId, 'AETCOM SKILLS', 'AETCOM']
                );

                if (aetcomTarget.length > 0) {
                    const targetId = aetcomTarget[0].id;
                    console.log(`Moving logs from Activity ${activity.id} to ${targetId} in Section ${sectionId}`);
                    
                    // Move logs
                    await connection.execute(
                        'UPDATE logs SET activity_id = ? WHERE activity_id = ?',
                        [targetId, activity.id]
                    );
                }

                // Delete the management skill activity
                await connection.execute(
                    'DELETE FROM log_activities WHERE id = ?',
                    [activity.id]
                );
            }
            console.log('MANAGEMENT SKILLS activities removed.');
        }

        // 2. Rename all "AETCOM SKILLS" to "AETCOM" and update category
        const [renameResult] = await connection.execute(
            'UPDATE log_activities SET name = ?, category = ? WHERE name = ?',
            ['AETCOM', 'AETCOM', 'AETCOM SKILLS']
        );
        console.log(`Renamed ${renameResult.affectedRows} AETCOM SKILLS to AETCOM.`);

        // 3. Also update category for any already named AETCOM
        const [catUpdate] = await connection.execute(
            'UPDATE log_activities SET category = ? WHERE name = ?',
            ['AETCOM', 'AETCOM']
        );
        console.log(`Updated category for ${catUpdate.affectedRows} AETCOM activities.`);

        console.log('Cleanup complete!');
    } catch (error) {
        console.error('Error during cleanup:', error);
    } finally {
        await connection.end();
    }
}

fixAetcomStructure();
