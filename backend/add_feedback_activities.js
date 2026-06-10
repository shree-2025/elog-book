const mysql = require('mysql2/promise');
require('dotenv').config();

async function addFeedbackActivities() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('💬 Adding Feedback section and activities to all departments...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        // Feedback activities to add
        const feedbackActivities = [
            { name: 'Trainees Feedback', description: 'Feedback from trainees about the program', category: 'GENERIC' },
            { name: 'Faculty Feedback', description: 'Feedback from faculty about trainees', category: 'GENERIC' }
        ];

        let totalSectionsAdded = 0;
        let totalActivitiesAdded = 0;

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Check if Feedback section exists
                const [existingSection] = await connection.execute(
                    'SELECT id FROM log_sections WHERE department_id = ? AND name = "Feedback"',
                    [dept.id]
                );

                let sectionId;

                if (existingSection.length === 0) {
                    // Create Feedback section
                    const [sectionResult] = await connection.execute(
                        `INSERT INTO log_sections (organization_id, department_id, name, display_order, is_fixed, status) 
                         VALUES (?, ?, 'Feedback', 6, 1, 'ACTIVE')`,
                        [1, dept.id] // Assuming organization_id = 1
                    );
                    sectionId = sectionResult.insertId;
                    console.log(`  ✅ Created Feedback section (ID: ${sectionId})`);
                    totalSectionsAdded++;
                } else {
                    sectionId = existingSection[0].id;
                    console.log(`  ℹ️  Feedback section already exists (ID: ${sectionId})`);
                }

                // Get current activities in Feedback section
                const [existingActivities] = await connection.execute(
                    'SELECT name FROM log_activities WHERE section_id = ?',
                    [sectionId]
                );

                const existingActivityNames = existingActivities.map(a => a.name);
                let departmentAdded = 0;

                // Add feedback activities that don't exist
                for (const activity of feedbackActivities) {
                    if (!existingActivityNames.includes(activity.name)) {
                        // Get the next display order
                        const [maxOrder] = await connection.execute(
                            'SELECT MAX(display_order) as max_order FROM log_activities WHERE section_id = ?',
                            [sectionId]
                        );
                        const nextOrder = (maxOrder[0]?.max_order || 0) + 1;

                        await connection.execute(
                            `INSERT INTO log_activities (section_id, name, description, category, display_order, is_fixed, status) 
                             VALUES (?, ?, ?, ?, ?, 1, 'ACTIVE')`,
                            [sectionId, activity.name, activity.description, activity.category, nextOrder]
                        );
                        console.log(`    ✓ Added feedback activity: ${activity.name}`);
                        departmentAdded++;
                        totalActivitiesAdded++;
                    } else {
                        console.log(`    - Feedback activity already exists: ${activity.name}`);
                    }
                }

                if (departmentAdded > 0) {
                    console.log(`  ✅ Added ${departmentAdded} new feedback activities`);
                } else {
                    console.log(`  ℹ️  No new feedback activities to add`);
                }

            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        console.log(`\n🎉 Successfully added ${totalSectionsAdded} Feedback sections and ${totalActivitiesAdded} feedback activities across all departments!`);
        console.log('\n💬 Feedback Activities:');
        feedbackActivities.forEach((activity, index) => {
            console.log(`${index + 1}. ${activity.name} - ${activity.description}`);
        });

    } catch (error) {
        console.error('Adding feedback activities failed:', error.message);
        process.exit(1);
    }
}

addFeedbackActivities();
