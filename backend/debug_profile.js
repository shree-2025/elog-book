const db = require('./db');

async function debugProfile(userId) {
    try {
        const [users] = await db.query(`
            SELECT 
                u.id,
                u.name, 
                u.email, 
                u.role, 
                u.department,
                u.academic_year as academicYear,
                YEAR(u.created_at) as admissionYear,
                u.gender,
                u.organization_id as organizationId,
                o.name as organizationName,
                m.name as mentor_name,
                h.name as hod_name,
                dm.department_id,
                dm_hod.user_id as hod_user_id
            FROM users u
            LEFT JOIN department_members dm ON u.id = dm.user_id AND dm.is_primary = 1
            LEFT JOIN users m ON dm.mentor_id = m.id
            LEFT JOIN organizations o ON u.organization_id = o.id
            LEFT JOIN department_members dm_hod ON dm.department_id = dm_hod.department_id AND dm_hod.role = 'HOD'
            LEFT JOIN users h ON dm_hod.user_id = h.id
            WHERE u.id = ?
        `, [userId]);

        console.log('Profile Data for ID:', userId);
        console.table(users);
        
        if (users.length > 0) {
            console.log('Mentor Name:', users[0].mentor_name);
            console.log('HOD Name:', users[0].hod_name);
            console.log('Admission Year:', users[0].admissionYear);
        }
    } catch (error) {
        console.error('Error debugging profile:', error);
    } finally {
        process.exit(0);
    }
}

// Try to debug the first student found
async function findAndDebug() {
    const [students] = await db.query("SELECT id FROM users WHERE role = 'STUDENT' LIMIT 1");
    if (students.length > 0) {
        await debugProfile(students[0].id);
    } else {
        console.log('No students found');
        process.exit(0);
    }
}

findAndDebug();
