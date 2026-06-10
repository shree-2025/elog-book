const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('=== Checking Users and Department Data ===\n');
        
        // Check all users with their roles
        const [users] = await connection.execute(`
            SELECT u.id, u.name, u.email, u.role, u.status,
                   dm.department_id, d.name as department_name,
                   f.id as faculty_id
            FROM users u
            LEFT JOIN department_members dm ON u.id = dm.user_id AND dm.is_primary = TRUE
            LEFT JOIN departments d ON dm.department_id = d.id
            LEFT JOIN faculty f ON u.id = f.user_id
            ORDER BY u.role, u.name
        `);
        
        console.log('All Users:');
        users.forEach(u => {
            console.log(`ID: ${u.id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, Dept: ${u.department_name || 'None'}, Faculty ID: ${u.faculty_id || 'None'}`);
        });
        
        console.log('\n=== Faculty Table ===');
        const [faculty] = await connection.execute('SELECT * FROM faculty');
        faculty.forEach(f => {
            console.log(`Faculty ID: ${f.id}, User ID: ${f.user_id}, Org ID: ${f.organization_id}, Dept ID: ${f.department_id}`);
        });
        
        console.log('\n=== Student Table ===');
        const [students] = await connection.execute('SELECT * FROM students LIMIT 5');
        students.forEach(s => {
            console.log(`Student ID: ${s.id}, User ID: ${s.user_id}, Org ID: ${s.organization_id}, Faculty ID: ${s.faculty_id}`);
        });
        
        console.log('\n=== Departments Table ===');
        const [departments] = await connection.execute('SELECT id, name, hod_id FROM departments');
        departments.forEach(d => {
            console.log(`Dept ID: ${d.id}, Name: ${d.name}, HOD ID: ${d.hod_id}`);
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

checkUsers();
