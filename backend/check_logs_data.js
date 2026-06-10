const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkLogsData() {
    let connection;
    
    try {
        const dbConfig = {
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        };
        connection = await mysql.createConnection(dbConfig);

        console.log('🔍 Checking logs data for Group Discussion activities...\n');

        // Check for logs with group discussion activities
        const [logs] = await connection.execute(`
            SELECT l.id, l.topic, l.moderator, l.feedback, l.section_id, l.activity_id,
                   ls.name as section_name, la.name as activity_name
            FROM logs l
            LEFT JOIN log_sections ls ON l.section_id = ls.id
            LEFT JOIN log_activities la ON l.activity_id = la.id
            WHERE ls.name LIKE '%Group%' OR ls.name LIKE '%Discussion%' OR la.name LIKE '%Group%' OR la.name LIKE '%Discussion%'
            ORDER BY l.id DESC
            LIMIT 10
        `);

        console.log(`Found ${logs.length} Group Discussion logs:`);
        logs.forEach(log => {
            console.log(`\nID: ${log.id}`);
            console.log(`Section: ${log.section_name}`);
            console.log(`Activity: ${log.activity_name}`);
            console.log(`Topic: ${log.topic || 'N/A'}`);
            console.log(`Moderator: ${log.moderator || 'EMPTY'}`);
            console.log(`Feedback: ${log.feedback || 'EMPTY'}`);
        });

        // Check if columns exist in the table structure
        const [columns] = await connection.execute(`
            SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'logs' AND COLUMN_NAME IN ('moderator', 'feedback')
        `);

        console.log(`\n📋 Column structure:`);
        columns.forEach(col => {
            console.log(`${col.COLUMN_NAME}: ${col.DATA_TYPE} (${col.IS_NULLABLE})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

checkLogsData();
