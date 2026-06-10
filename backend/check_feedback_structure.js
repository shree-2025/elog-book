const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkFeedbackStructure() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔍 Checking feedback structure...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE" LIMIT 3');
        
        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Find sections related to feedback
                const [feedbackSections] = await connection.execute(
                    'SELECT id, name, is_fixed FROM log_sections WHERE department_id = ? AND (name LIKE "%feedback%" OR name LIKE "%Feedback%")',
                    [dept.id]
                );

                if (feedbackSections.length === 0) {
                    console.log('  No feedback sections found');
                    continue;
                }

                for (const section of feedbackSections) {
                    console.log(`  📂 Section: ${section.name} ${section.is_fixed ? '🔒' : ''} (ID: ${section.id})`);
                    
                    // Get activities in this section
                    const [activities] = await connection.execute(
                        'SELECT id, name, description, is_fixed, category FROM log_activities WHERE section_id = ?',
                        [section.id]
                    );

                    if (activities.length === 0) {
                        console.log('    No activities found');
                        continue;
                    }

                    for (const activity of activities) {
                        const lockIcon = activity.is_fixed ? '🔒' : '';
                        console.log(`    ${lockIcon} ${activity.name} (${activity.category || 'GENERIC'})`);
                    }
                }
                
            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        
    } catch (error) {
        console.error('Error checking feedback structure:', error.message);
        process.exit(1);
    }
}

checkFeedbackStructure();
