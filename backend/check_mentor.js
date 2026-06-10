const mysql = require('mysql2');
const dotenv = require('dotenv');
dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'elogbook',
    port: parseInt(process.env.DB_PORT) || 3306
}).promise();

async function checkMentorMapping() {
    try {
        console.log('Checking department_members schema:');
        const [columns] = await pool.query('SHOW COLUMNS FROM department_members');
        console.log(JSON.stringify(columns, null, 2));

        console.log('\nChecking some student records in department_members:');
        const [members] = await pool.query(`
            SELECT dm.*, u.name as user_name, u.role, m.name as mentor_name
            FROM department_members dm
            JOIN users u ON dm.user_id = u.id
            LEFT JOIN users m ON dm.mentor_id = m.id
            WHERE u.role = 'STUDENT'
            LIMIT 5
        `);
        console.log(JSON.stringify(members, null, 2));

    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit();
    }
}

checkMentorMapping();
