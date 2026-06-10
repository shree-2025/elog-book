const mysql = require('mysql2/promise');
require('dotenv').config();

async function addNewFixedActivities() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔧 Adding new fixed activities to all departments...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        // New activities to add as fixed activities to Academic section
        const newFixedActivities = [
            { name: 'Case Presentation', description: '', category: 'GENERIC' },
            { name: 'Guest Lectures', description: '', category: 'GENERIC' },
            { name: 'Teaching Activity', description: '', category: 'GENERIC' },
            { name: 'BCBR', description: 'Bedside Clinical Biochemistry Rounds', category: 'GENERIC' }, // Will update with correct full form
            { name: 'CME', description: 'Continuing Medical Education', category: 'GENERIC' },
            { name: 'Workshop', description: '', category: 'GENERIC' },
            { name: 'Ethical Good Clinical Practices', description: '', category: 'GENERIC' }
        ];

        let totalAdded = 0;

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Find the Academic section for this department
                const [academicSection] = await connection.execute(
                    'SELECT id FROM log_sections WHERE department_id = ? AND name = "Academic"',
                    [dept.id]
                );

                if (academicSection.length === 0) {
                    console.log(`  No Academic section found for department ${dept.name}`);
                    continue;
                }

                const sectionId = academicSection[0].id;
                console.log(`  Found Academic section ID: ${sectionId}`);

                // Get current activities in Academic section
                const [existingActivities] = await connection.execute(
                    'SELECT name FROM log_activities WHERE section_id = ?',
                    [sectionId]
                );

                const existingActivityNames = existingActivities.map(a => a.name);
                let departmentAdded = 0;

                // Add new fixed activities that don't exist
                for (const activity of newFixedActivities) {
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
                        console.log(`    ✓ Added fixed activity: ${activity.name}`);
                        departmentAdded++;
                        totalAdded++;
                    } else {
                        console.log(`    - Activity already exists: ${activity.name}`);
                    }
                }

                if (departmentAdded > 0) {
                    console.log(`  ✅ Added ${departmentAdded} new fixed activities`);
                } else {
                    console.log(`  ℹ️  No new activities to add`);
                }

            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        console.log(`\n🎉 Successfully added ${totalAdded} new fixed activities across all departments!`);
        console.log('\n📋 Added Activities:');
        newFixedActivities.forEach((activity, index) => {
            console.log(`${index + 1}. ${activity.name} - ${activity.description || 'No description'}`);
        });

    } catch (error) {
        console.error('Adding fixed activities failed:', error.message);
        process.exit(1);
    }
}

addNewFixedActivities();
