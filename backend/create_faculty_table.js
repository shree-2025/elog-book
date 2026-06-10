const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function createFacultyTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating faculty table...');
        
        const schema = fs.readFileSync('./schema_faculty.sql', 'utf8');
        await connection.execute(schema);
        
        console.log('Faculty table created successfully!');
        
        // Migrate existing faculty users to faculty table
        console.log('Migrating existing faculty users...');
        
        const [facultyUsers] = await connection.execute(`
            SELECT u.id, u.organization_id, d.id as dept_id
            FROM users u
            JOIN departments d ON u.department = d.name
            WHERE u.role = 'FACULTY'
        `);
        
        // Get admin users for org
        const [adminUsers] = await connection.execute(`
            SELECT id, organization_id 
            FROM users 
            WHERE role IN ('ADMIN', 'PRINCIPAL')
        `);
        
        const adminByOrg = {};
        adminUsers.forEach(admin => {
            adminByOrg[admin.organization_id] = admin.id;
        });
        
        for (const faculty of facultyUsers) {
            const adminId = adminByOrg[faculty.organization_id];
            if (adminId && faculty.dept_id) {
                await connection.execute(`
                    INSERT INTO faculty (organization_id, admin_id, department_id, user_id)
                    VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP
                `, [faculty.organization_id, adminId, faculty.dept_id, faculty.id]);
            }
        }
        
        console.log('Migration completed!');
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

createFacultyTable();
