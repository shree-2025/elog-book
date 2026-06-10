const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function runMigrations() {
    const password = process.env.DB_PASSWORD || '';
    
    try {
        console.log('Connecting to database...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: password,
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('Running student_id migration...');
        const studentIdSQL = fs.readFileSync('migrations/20250410_add_student_id.sql', 'utf8');
        await connection.execute(studentIdSQL);
        console.log('✓ Student ID migration completed');

        console.log('Running medical_council migration...');
        const medicalCouncilSQL = fs.readFileSync('migrations/20250410_add_medical_council.sql', 'utf8');
        await connection.execute(medicalCouncilSQL);
        console.log('✓ Medical Council migration completed');

        await connection.end();
        console.log('\n🎉 All migrations completed successfully!');
        
    } catch (error) {
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n❌ Access denied. Please check your MySQL password in .env file or run the migrations manually:');
            console.log('1. Open MySQL command line');
            console.log('2. Enter: USE elogbook;');
            console.log('3. Enter: SOURCE migrations/20250410_add_student_id.sql;');
            console.log('4. Enter: SOURCE migrations/20250410_add_medical_council.sql;');
        } else {
            console.error('Migration failed:', error.message);
        }
        process.exit(1);
    }
}

runMigrations();
