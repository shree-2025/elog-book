const mysql = require('mysql2/promise');
require('dotenv').config();

async function refactorUsersTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Refactoring users table...');
        
        // Remove columns: department, academic_year, gender, external_id, phone, last_login, updated_at
        // We keep: id, organization_id, name, email, password, role, status, is_password_changed, created_at
        
        await connection.execute(`
            ALTER TABLE users 
            DROP COLUMN IF EXISTS department,
            DROP COLUMN IF EXISTS academic_year,
            DROP COLUMN IF EXISTS gender,
            DROP COLUMN IF EXISTS external_id,
            DROP COLUMN IF EXISTS phone,
            DROP COLUMN IF EXISTS last_login,
            DROP COLUMN IF EXISTS updated_at
        `);
        
        console.log('Users table refactored successfully!');
    } catch (error) {
        console.error('Error refactoring users table:', error);
    } finally {
        await connection.end();
    }
}

refactorUsersTable();
