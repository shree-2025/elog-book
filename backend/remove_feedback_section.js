const mysql = require('mysql2/promise');
require('dotenv').config();

async function removeFeedbackSection() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🗑️ Removing Feedback section and activities from all departments...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        let totalSectionsRemoved = 0;
        let totalActivitiesRemoved = 0;

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Find Feedback section
                const [feedbackSections] = await connection.execute(
                    'SELECT id FROM log_sections WHERE department_id = ? AND name = "Feedback"',
                    [dept.id]
                );

                if (feedbackSections.length === 0) {
                    console.log('  No Feedback section found');
                    continue;
                }

                const sectionId = feedbackSections[0].id;
                console.log(`  Found Feedback section ID: ${sectionId}`);

                // Get activities count before deletion
                const [activities] = await connection.execute(
                    'SELECT COUNT(*) as count FROM log_activities WHERE section_id = ?',
                    [sectionId]
                );
                const activitiesCount = activities[0].count;
                console.log(`  Found ${activitiesCount} activities in Feedback section`);

                // Delete activities
                await connection.execute(
                    'DELETE FROM log_activities WHERE section_id = ?',
                    [sectionId]
                );
                console.log(`  ✅ Removed ${activitiesCount} activities`);
                totalActivitiesRemoved += activitiesCount;

                // Delete section
                await connection.execute(
                    'DELETE FROM log_sections WHERE id = ?',
                    [sectionId]
                );
                console.log(`  ✅ Removed Feedback section`);
                totalSectionsRemoved++;

            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        console.log(`\n🎉 Successfully removed ${totalSectionsRemoved} Feedback sections and ${totalActivitiesRemoved} feedback activities from all departments!`);
        console.log('\n✅ Feedback is now only available through the sidebar navigation with Trainees and Faculty Feedback cards.');

    } catch (error) {
        console.error('Removing feedback section failed:', error.message);
        process.exit(1);
    }
}

removeFeedbackSection();
