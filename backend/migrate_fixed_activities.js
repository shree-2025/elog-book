const mysql = require('mysql2/promise');
require('dotenv').config();
const { seedDefaultSections } = require('./controllers/logbookStructureController');

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('--- Starting Fixed Activities Migration ---');

        // Fetch all departments and their organizations
        const [departments] = await connection.execute('SELECT id, organization_id FROM departments');
        console.log(`Found ${departments.length} departments to process.`);

        for (const dept of departments) {
            console.log(`Processing Department ID: ${dept.id} (Org: ${dept.organization_id})...`);
            const success = await seedDefaultSections(dept.organization_id || 1, dept.id);
            if (success) {
                console.log(`  [SUCCESS] Seeded activities for Dept ${dept.id}`);
            } else {
                console.log(`  [FAILED] Could not seed activities for Dept ${dept.id}`);
            }
        }

        console.log('--- Migration Completed ---');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

migrate();
