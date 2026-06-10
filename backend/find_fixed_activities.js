const mysql = require('mysql2/promise');
require('dotenv').config();

async function findFixedActivities() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔍 Finding all fixed activities in the database...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        const allFixedActivities = new Map();

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Get all sections for this department
                const [sections] = await connection.execute(
                    'SELECT id, name, is_fixed FROM log_sections WHERE department_id = ? AND status = "ACTIVE" ORDER BY display_order',
                    [dept.id]
                );

                if (sections.length === 0) {
                    console.log('  No sections found');
                    continue;
                }

                for (const section of sections) {
                    console.log(`  📂 Section: ${section.name} ${section.is_fixed ? '🔒' : ''}`);
                    
                    // Get all activities for this section
                    const [activities] = await connection.execute(
                        'SELECT id, name, description, is_fixed, category, display_order FROM log_activities WHERE section_id = ? AND status = "ACTIVE" ORDER BY display_order',
                        [section.id]
                    );

                    if (activities.length === 0) {
                        console.log('    No activities found');
                        continue;
                    }

                    for (const activity of activities) {
                        const activityKey = `${section.name} - ${activity.name}`;
                        const lockIcon = activity.is_fixed ? '🔒' : '';
                        
                        console.log(`    ${lockIcon} ${activity.name} (${activity.category || 'GENERIC'})`);
                        
                        if (activity.is_fixed) {
                            if (!allFixedActivities.has(activityKey)) {
                                allFixedActivities.set(activityKey, {
                                    name: activity.name,
                                    description: activity.description,
                                    category: activity.category,
                                    sections: new Set(),
                                    departments: new Set()
                                });
                            }
                            
                            allFixedActivities.get(activityKey).sections.add(section.name);
                            allFixedActivities.get(activityKey).departments.add(dept.name);
                        }
                    }
                }
                
            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        // Summary of all unique fixed activities
        console.log('\n📊 SUMMARY OF ALL UNIQUE FIXED ACTIVITIES:');
        console.log('=' .repeat(60));
        
        const activityArray = Array.from(allFixedActivities.entries());
        
        if (activityArray.length === 0) {
            console.log('No fixed activities found in the database.');
        } else {
            activityArray.forEach(([key, activity], index) => {
                console.log(`\n${index + 1}. ${activity.name}`);
                console.log(`   Description: ${activity.description || 'None'}`);
                console.log(`   Category: ${activity.category || 'GENERIC'}`);
                console.log(`   Found in sections: ${Array.from(activity.sections).join(', ')}`);
                console.log(`   Found in departments: ${Array.from(activity.departments).join(', ')}`);
            });
            
            console.log(`\n📈 Total unique fixed activities found: ${activityArray.length}`);
        }

        await connection.end();
        
    } catch (error) {
        console.error('Error finding fixed activities:', error.message);
        process.exit(1);
    }
}

findFixedActivities();
