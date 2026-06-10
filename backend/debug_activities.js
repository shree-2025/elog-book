const mysql = require('mysql2/promise');
require('dotenv').config();

async function debugActivities() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('🔍 Querying BCBR and Workshop activities...\n');

        const [rows] = await connection.execute(
            'SELECT id, name, category, description FROM log_activities WHERE name LIKE "%BCBR%" OR name LIKE "%Workshop%" OR description LIKE "%Biomedical Research%" LIMIT 20'
        );

        console.log(JSON.stringify(rows, null, 2));

        await connection.end();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

debugActivities();
