const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function fixAdminPassword() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Updating admin password to "password123"...');
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        const [result] = await connection.execute(
            'UPDATE users SET password = ?, is_password_changed = 1 WHERE email = ?',
            [hashedPassword, 'admin@example.com']
        );
        
        if (result.affectedRows > 0) {
            console.log('Admin password updated successfully!');
        } else {
            console.log('Admin user not found with email admin@example.com');
        }
    } catch (error) {
        console.error('Error fixing admin password:', error);
    } finally {
        await connection.end();
    }
}

fixAdminPassword();
