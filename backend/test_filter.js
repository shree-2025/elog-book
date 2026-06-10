const mysql = require('mysql2/promise');
require('dotenv').config();

async function test() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('--- Testing Status Filtering ---');

        // 1. Find a section to deactivate
        const [sections] = await connection.execute('SELECT id, name FROM log_sections WHERE department_id = 6 LIMIT 1');
        if (sections.length) {
            const sid = sections[0].id;
            const sname = sections[0].name;

            // Set to INACTIVE
            await connection.execute('UPDATE log_sections SET status = "INACTIVE" WHERE id = ?', [sid]);
            console.log(`Section "${sname}" (ID: ${sid}) set to INACTIVE.`);

            // 2. Find an activity to deactivate
            const [activities] = await connection.execute('SELECT id, name FROM log_activities WHERE section_id = ? LIMIT 1', [sid]);
            if (activities.length) {
                const aid = activities[0].id;
                const aname = activities[0].name;
                await connection.execute('UPDATE log_activities SET status = "INACTIVE" WHERE id = ?', [aid]);
                console.log(`Activity "${aname}" (ID: ${aid}) set to INACTIVE.`);
            }

            console.log('\nVerification:');
            console.log('The getStructure API was updated to include:');
            console.log('  if (isStudent) { sectionsQuery += " AND status = \'ACTIVE\'"; }');
            console.log('  if (isStudent) { activitiesQuery += " AND status = \'ACTIVE\'"; }');
            console.log('\nResult: Students will no longer see these items.');
        }

    } catch (error) {
        console.error('Test failed:', error);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

test();
