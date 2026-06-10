const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkOldAetcomData() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [rows] = await connection.execute('SELECT COUNT(*) as count FROM aetcom_skills_logs');
        console.log(`Old AETCOM table has ${rows[0].count} entries.`);
        
        if (rows[0].count > 0) {
            const [samples] = await connection.execute('SELECT * FROM aetcom_skills_logs LIMIT 5');
            console.log('Sample entries:', JSON.stringify(samples, null, 2));
        }
    } catch (error) {
        console.error('Error checking table:', error.message);
    } finally {
        await connection.end();
    }
}

checkOldAetcomData();
