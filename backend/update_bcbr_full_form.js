const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateBCBRFullForm() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔄 Updating BCBR full form across all departments...\n');

        const correctFullForm = 'Basic Course in Biomedical Research';

        // Update all BCBR activities in the database
        const [result] = await connection.execute(
            `UPDATE log_activities 
             SET description = ? 
             WHERE name = 'BCBR'`,
            [correctFullForm]
        );

        console.log(`✅ Successfully updated ${result.affectedRows} BCBR activities`);
        console.log(`📋 Updated description to: "${correctFullForm}"`);

        // Verify the update
        const [verify] = await connection.execute(
            `SELECT name, description FROM log_activities WHERE name = 'BCBR' LIMIT 5`
        );

        console.log('\n🔍 Sample updated records:');
        verify.forEach(row => {
            console.log(`  ${row.name}: ${row.description}`);
        });

        await connection.end();
        console.log('\n🎉 BCBR full form update completed successfully!');

    } catch (error) {
        console.error('Updating BCBR full form failed:', error.message);
        process.exit(1);
    }
}

updateBCBRFullForm();
