const mysql = require('mysql2/promise');
require('dotenv').config();

async function testStudentId() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306
        });

        // Check if any students have student_id
        const [students] = await connection.execute(
            'SELECT id, name, email, student_id FROM users WHERE role = "STUDENT" LIMIT 5'
        );
        
        console.log('Sample students:');
        console.table(students);
        
        // Test the exact query from getProfile
        if (students.length > 0) {
            const testUserId = students[0].id;
            console.log(`\nTesting getProfile query for user ID: ${testUserId}`);
            
            const [profileData] = await connection.execute(`
                SELECT 
                    u.id,
                    u.name, 
                    u.email, 
                    u.role,
                    u.student_id,
                    u.organization_id as organizationId,
                    o.name as organizationName,
                    m.name as mentor_name,
                    (SELECT name FROM users WHERE id = s.co_guide_id) as co_guide_name,
                    h.name as hod_name,
                    d.name as department,
                    s.date_of_birth,
                    s.mbbs_year_of_passing,
                    s.mbbs_college,
                    s.mbbs_university,
                    s.medical_registration_no,
                    s.medical_registration_date,
                    s.medical_council_name,
                    s.permanent_address,
                    s.mobile_no,
                    s.date_of_joining_pg,
                    s.expected_end_date_pg,
                    s.profile_photo,
                    s.batch,
                    s.enrollment_number,
                    o.university_name as organizationUniversity,
                    f.designation
                FROM users u
                LEFT JOIN students s ON u.id = s.user_id
                LEFT JOIN faculty f ON u.id = f.user_id
                LEFT JOIN users m ON m.id = s.faculty_id
                LEFT JOIN departments d ON d.id = COALESCE(
                    (SELECT id FROM departments WHERE hod_id = u.id LIMIT 1),
                    f.department_id,
                    s.department_id
                )
                LEFT JOIN users h ON h.id = d.hod_id
                LEFT JOIN organizations o ON u.organization_id = o.id
                WHERE u.id = ?
            `, [testUserId]);
            
            console.log('\nProfile query result:');
            console.table(profileData);
            console.log('\nStudent ID from profile:', profileData[0]?.student_id);
        }

        await connection.end();
    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

testStudentId();
