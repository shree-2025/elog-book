const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrateStudentDepartment() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('=== Adding department_id to students table ===\n');
        
        // Add department_id column to students table
        await connection.execute(`
            ALTER TABLE students 
            ADD COLUMN department_id INT,
            ADD INDEX idx_student_dept (department_id),
            ADD FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
        `);
        console.log('Added department_id column to students table');
        
        // Update students with department from faculty table
        await connection.execute(`
            UPDATE students s
            JOIN faculty f ON s.faculty_id = f.id
            SET s.department_id = f.department_id
            WHERE s.faculty_id IS NOT NULL
        `);
        console.log('Updated students with department from faculty table');
        
        // Update students from department_members
        await connection.execute(`
            UPDATE students s
            JOIN department_members dm ON s.user_id = dm.user_id
            SET s.department_id = dm.department_id
            WHERE dm.is_primary = TRUE AND s.department_id IS NULL
        `);
        console.log('Updated remaining students from department_members');
        
        // Check results
        const [students] = await connection.execute(`
            SELECT s.id, s.user_id, u.name, u.email, s.department_id, d.name as dept_name
            FROM students s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN departments d ON s.department_id = d.id
            LIMIT 10
        `);
        
        console.log('\n=== Updated Students ===');
        students.forEach(s => {
            console.log(`Student: ${s.name}, Dept: ${s.dept_name || 'None'}, Dept ID: ${s.department_id}`);
        });
        
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('department_id column already exists in students table');
        } else {
            console.error('Error:', error);
        }
    } finally {
        await connection.end();
    }
}

migrateStudentDepartment();
