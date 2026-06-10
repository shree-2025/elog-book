const db = require('./db');
const bcrypt = require('bcrypt');

async function seedUsers() {
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const users = [
        // Principal: Root admin, password already changed so can login immediately
        { name: 'Dr. Principal', email: 'principal@example.com', role: 'PRINCIPAL', department: 'Administration', isChanged: true },
        // Others: Need reset to test flow
        { name: 'Academic Officer', email: 'office@example.com', role: 'ACADEMIC_OFFICE', department: 'Administration', isChanged: false },
        { name: 'Dr. HOD Medicine', email: 'hod.med@example.com', role: 'HOD', department: 'General Medicine', isChanged: false },
        { name: 'Dr. Faculty Med', email: 'faculty.med@example.com', role: 'FACULTY', department: 'General Medicine', isChanged: false },
        { name: 'Student Med', email: 'student.med@example.com', role: 'STUDENT', department: 'General Medicine', isChanged: false },
        { name: 'Admin User', email: 'admin@example.com', role: 'ADMIN', department: 'IT', isChanged: true }
    ];

    console.log('Seeding users...');

    for (const user of users) {
        try {
            // Check if user exists
            const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [user.email]);

            if (existing.length === 0) {
                const [result] = await db.query(
                    'INSERT INTO users (organization_id, name, email, password, role, department, is_password_changed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
                    [1, user.name, user.email, hashedPassword, user.role, user.department, user.isChanged]
                );
                
                if (user.role === 'STUDENT') {
                   // For seeding, we don't have all details, but we ensure the row exists
                   await db.query(
                       'INSERT INTO students (organization_id, user_id, created_at) VALUES (?, ?, NOW())',
                       [1, result.insertId]
                   );
                }

                console.log(`Created user: ${user.role} (${user.email}) - Reset Required: ${!user.isChanged}`);
            } else {
                console.log(`User already exists: ${user.role} (${user.email})`);
                
                // Ensure profile exists for existing student users during seed/re-seed
                if (user.role === 'STUDENT') {
                    await db.query(
                        'INSERT IGNORE INTO students (organization_id, user_id, created_at) VALUES (?, ?, NOW())',
                        [1, existing[0].id]
                    );
                }
            }
        } catch (error) {
            console.error(`Error creating ${user.role}:`, error);
        }
    }

    console.log('\nSeeding complete.');
    console.log('Default Password for all users:', password);
    process.exit(0);
}

seedUsers();
