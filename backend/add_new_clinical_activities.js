const mysql = require('mysql2/promise');
require('dotenv').config();

async function addNewClinicalActivities() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🏥 Adding new clinical activities to all departments...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        // New clinical activities to add to Clinical & Practical Experience section
        const newClinicalActivities = [
            { name: 'DRP', description: 'Departmental Rotation Program', category: 'GENERIC' },
            { name: 'Clinical Activity', description: '', category: 'GENERIC' },
            { name: 'Lab Activity', description: '', category: 'GENERIC' },
            { name: 'Field Work', description: '', category: 'GENERIC' },
            { name: 'Health Camps', description: '', category: 'GENERIC' }
        ];

        let totalAdded = 0;

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Find the Clinical & Practical Experience section for this department
                const [clinicalSection] = await connection.execute(
                    'SELECT id FROM log_sections WHERE department_id = ? AND name = "Clinical & Practical Experience"',
                    [dept.id]
                );

                if (clinicalSection.length === 0) {
                    console.log(`  No Clinical & Practical Experience section found for department ${dept.name}`);
                    continue;
                }

                const sectionId = clinicalSection[0].id;
                console.log(`  Found Clinical & Practical Experience section ID: ${sectionId}`);

                // Get current activities in Clinical & Practical Experience section
                const [existingActivities] = await connection.execute(
                    'SELECT name FROM log_activities WHERE section_id = ?',
                    [sectionId]
                );

                const existingActivityNames = existingActivities.map(a => a.name);
                let departmentAdded = 0;

                // Add new clinical activities that don't exist
                for (const activity of newClinicalActivities) {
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
                        console.log(`    ✓ Added fixed clinical activity: ${activity.name}`);
                        departmentAdded++;
                        totalAdded++;
                    } else {
                        console.log(`    - Clinical activity already exists: ${activity.name}`);
                    }
                }

                if (departmentAdded > 0) {
                    console.log(`  ✅ Added ${departmentAdded} new clinical activities`);
                } else {
                    console.log(`  ℹ️  No new clinical activities to add`);
                }

            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        console.log(`\n🎉 Successfully added ${totalAdded} new clinical fixed activities across all departments!`);
        console.log('\n🏥 Added Clinical Activities:');
        newClinicalActivities.forEach((activity, index) => {
            console.log(`${index + 1}. ${activity.name} - ${activity.description || 'No description'}`);
        });

    } catch (error) {
        console.error('Adding clinical activities failed:', error.message);
        process.exit(1);
    }
}

addNewClinicalActivities();
