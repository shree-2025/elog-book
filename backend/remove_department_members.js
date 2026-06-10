const mysql = require('mysql2/promise');
require('dotenv').config();

async function removeDepartmentMembers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('=== Removing department_members table ===\n');
        
        // First, backup critical data for HODs
        const [hodData] = await connection.execute(`
            SELECT u.id as user_id, dm.department_id, d.name as dept_name, u.name as hod_name
            FROM users u
            JOIN department_members dm ON u.id = dm.user_id
            JOIN departments d ON dm.department_id = d.id
            WHERE u.role = 'HOD' AND dm.is_primary = TRUE
        `);
        
        console.log('HODs that will lose department mapping:');
        hodData.forEach(hod => {
            console.log(`HOD: ${hod.hod_name}, Dept: ${hod.dept_name} (ID: ${hod.department_id})`);
        });
        
        // Update departments table to keep hod_id mapping
        for (const hod of hodData) {
            await connection.execute(
                'UPDATE departments SET hod_id = ? WHERE id = ?',
                [hod.user_id, hod.department_id]
            );
        }
        console.log('\nUpdated departments table with HOD mappings');
        
        // Drop the department_members table
        await connection.execute('DROP TABLE IF EXISTS department_members');
        console.log('Dropped department_members table');
        
        // Verify the result
        const [departments] = await connection.execute(`
            SELECT d.id, d.name, d.hod_id, u.name as hod_name
            FROM departments d
            LEFT JOIN users u ON d.hod_id = u.id
        `);
        
        console.log('\n=== Departments after cleanup ===');
        departments.forEach(d => {
            console.log(`Dept: ${d.name}, HOD: ${d.hod_name || 'None'}`);
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await connection.end();
    }
}

removeDepartmentMembers();
