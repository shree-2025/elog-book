const mysql = require('mysql2/promise');
require('dotenv').config();

async function removePaperPosterFromAcademic() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🗑️ Removing PAPER/ POSTER Presentation from Academic section...\n');

        // Get all departments
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE"');
        console.log(`Found ${departments.length} active departments\n`);

        let totalRemoved = 0;

        for (const dept of departments) {
            console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);
            
            try {
                // Find Academic section
                const [academicSection] = await connection.execute(
                    'SELECT id FROM log_sections WHERE department_id = ? AND name = "Academic"',
                    [dept.id]
                );

                if (academicSection.length === 0) {
                    console.log('  No Academic section found');
                    continue;
                }

                const sectionId = academicSection[0].id;
                console.log(`  Found Academic section ID: ${sectionId}`);

                // Delete PAPER/ POSTER Presentation activity
                const [result] = await connection.execute(
                    'DELETE FROM log_activities WHERE section_id = ? AND name = "PAPER/ POSTER Presentation"',
                    [sectionId]
                );

                if (result.affectedRows > 0) {
                    console.log(`  ✅ Removed PAPER/ POSTER Presentation`);
                    totalRemoved++;
                } else {
                    console.log(`  ℹ️  PAPER/ POSTER Presentation not found`);
                }

            } catch (error) {
                console.error(`  Error processing department ${dept.name}:`, error.message);
            }
            
            console.log('');
        }

        await connection.end();
        console.log(`\n🎉 Successfully removed PAPER/ POSTER Presentation from ${totalRemoved} departments!`);
        console.log('\n✅ PAPER/ POSTER Presentation is now only in Achievements section.');

    } catch (error) {
        console.error('Removing PAPER/ POSTER Presentation failed:', error.message);
        process.exit(1);
    }
}

removePaperPosterFromAcademic();
