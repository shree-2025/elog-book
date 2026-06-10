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
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('Running student_id migration...');
        
        // Run student_id migration statements separately
        await connection.execute('ALTER TABLE users ADD COLUMN student_id VARCHAR(50) NULL AFTER email');
        console.log('✓ Added student_id column');
        
        try {
            await connection.execute('CREATE INDEX idx_users_student_id ON users(student_id)');
            console.log('✓ Created student_id index');
        } catch (err) {
            if (err.code !== 'ER_DUP_KEYNAME') {
                console.log('⚠ Index may already exist:', err.message);
            }
        }
        
        try {
            await connection.execute('ALTER TABLE users ADD CONSTRAINT unique_student_id UNIQUE (student_id)');
            console.log('✓ Added student_id unique constraint');
        } catch (err) {
            if (err.code !== 'ER_DUP_KEYNAME') {
                console.log('⚠ Constraint may already exist:', err.message);
            }
        }

        console.log('Running medical_council migration...');
        await connection.execute('ALTER TABLE students ADD COLUMN medical_council_name VARCHAR(255) NULL AFTER medical_registration_no');
        console.log('✓ Added medical_council_name column');

        await connection.end();
        console.log('\n🎉 All migrations completed successfully!');
        
    } catch (error) {
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n❌ Access denied. Please check your MySQL password in .env file');
        } else if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('⚠ Column already exists - migration may have been run before');
        } else {
            console.error('Migration failed:', error.message);
        }
        process.exit(1);
    }
}

runMigrations();
