const mysql = require('mysql2/promise');
require('dotenv').config();

async function testStudentIdStructure() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        console.log('Testing student_id structure...\n');

        // Check if student_id exists in students table
        console.log('1. Checking students table structure...');
        const [studentsColumns] = await connection.execute('DESCRIBE students');
        const hasStudentIdInStudents = studentsColumns.some(col => col.Field === 'student_id');
        console.log('   ✓ student_id column in students table:', hasStudentIdInStudents);

        // Check if student_id was removed from users table
        console.log('\n2. Checking users table structure...');
        const [usersColumns] = await connection.execute('DESCRIBE users');
        const hasStudentIdInUsers = usersColumns.some(col => col.Field === 'student_id');
        console.log('   ✓ student_id column removed from users table:', !hasStudentIdInUsers);

        // Test the getProfile query with a student
        console.log('\n3. Testing getProfile query...');
        const [testStudent] = await connection.execute(
            'SELECT u.id, u.name, u.email, s.student_id FROM users u LEFT JOIN students s ON u.id = s.user_id WHERE u.role = "STUDENT" LIMIT 1'
        );
        
        if (testStudent.length > 0) {
            const studentId = testStudent[0].id;
            console.log(`   Testing with student ID: ${studentId}`);
            
            const [profileData] = await connection.execute(`
                SELECT 
                    u.id,
                    u.name, 
                    u.email, 
                    u.role,
                    s.student_id,
                    u.organization_id as organizationId
                FROM users u
                LEFT JOIN students s ON u.id = s.user_id
                WHERE u.id = ?
            `, [studentId]);
            
            console.log('   ✓ Profile query result:', {
                id: profileData[0]?.id,
                name: profileData[0]?.name,
                student_id: profileData[0]?.student_id
            });
        } else {
            console.log('   ⚠ No students found to test with');
        }

        // Check foreign key relationship
        console.log('\n4. Checking foreign key relationship...');
        const [constraints] = await connection.execute(`
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                CONSTRAINT_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_SCHEMA = 'elogbook' 
            AND (TABLE_NAME = 'students' OR TABLE_NAME = 'users')
            AND REFERENCED_TABLE_NAME IS NOT NULL
        `);
        
        console.log('   ✓ Foreign key constraints:');
        constraints.forEach(constraint => {
            console.log(`     ${constraint.TABLE_NAME}.${constraint.COLUMN_NAME} -> ${constraint.REFERENCED_TABLE_NAME}.${constraint.REFERENCED_COLUMN_NAME}`);
        });

        await connection.end();
        console.log('\n🎉 Student ID structure test completed successfully!');
        
    } catch (error) {
        console.error('Test failed:', error.message);
        process.exit(1);
    }
}

testStudentIdStructure();
