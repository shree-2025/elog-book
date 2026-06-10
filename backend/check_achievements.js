const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAchievements() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔍 Checking Achievements section structure...\n');

        // Get one department's achievements section
        const [departments] = await connection.execute('SELECT id, name FROM departments WHERE status = "ACTIVE" LIMIT 1');
        
        if (departments.length === 0) {
            console.log('No departments found');
            return;
        }

        const dept = departments[0];
        console.log(`📁 Department: ${dept.name} (ID: ${dept.id})`);

        const [achievementsSection] = await connection.execute(
            'SELECT id, name FROM log_sections WHERE department_id = ? AND name LIKE "%Achievement%"',
            [dept.id]
        );

        if (achievementsSection.length === 0) {
            console.log('No Achievements section found');
            return;
        }

        const section = achievementsSection[0];
        console.log(`\n📂 Section: ${section.name} (ID: ${section.id})`);

        const [activities] = await connection.execute(
            'SELECT id, name, description FROM log_activities WHERE section_id = ?',
            [section.id]
        );

        console.log('\n📋 Activities in Achievements section:');
        activities.forEach((activity, index) => {
            console.log(`${index + 1}. ${activity.name} - ${activity.description || 'No description'}`);
        });

        await connection.end();

    } catch (error) {
        console.error('Error checking achievements:', error.message);
        process.exit(1);
    }
}

checkAchievements();
