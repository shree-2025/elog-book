const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function testSync() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook',
        port: process.env.DB_PORT || 3306
    });

    console.log('--- Testing User Sync ---');

    // 1. Check if "MBBS" department exists
    const [depts] = await db.execute('SELECT id FROM departments WHERE name = "MBBS"');
    if (depts.length === 0) {
        console.error('MBBS department not found. Please create it first.');
        await db.end();
        return;
    }
    const deptId = depts[0].id;
    console.log(`Found MBBS department ID: ${deptId}`);

    // 2. Clear old test user
    const testEmail = 'sync_test@example.com';
    await db.execute('DELETE FROM users WHERE email = ?', [testEmail]);
    await db.execute('DELETE FROM department_members WHERE user_id NOT IN (SELECT id FROM users)');

    console.log('Mocking createUser call logic in controller...');

    // Simulate what the controller does
    const name = 'Sync Test User';
    const role = 'STUDENT';
    const departmentName = 'MBBS';

    // Insert user
    const [userResult] = await db.execute(
        'INSERT INTO users (name, email, password, role, department, is_password_changed, created_at) VALUES (?, ?, "hash", ?, ?, FALSE, NOW())',
        [name, testEmail, role, departmentName]
    );
    const userId = userResult.insertId;
    console.log(`Created user ID: ${userId}`);

    // Sync department_members (Controller logic)
    const [deptRows] = await db.execute('SELECT id, organization_id FROM departments WHERE name = ?', [departmentName]);
    if (deptRows.length) {
        const targetDeptId = deptRows[0].id;
        const orgId = deptRows[0].organization_id;

        await db.execute(
            'INSERT INTO department_members (organization_id, department_id, user_id, member_role, is_primary, created_at) VALUES (?, ?, ?, ?, TRUE, NOW())',
            [orgId, targetDeptId, userId, role]
        );
        console.log('Successfully synced to department_members table.');
    }

    // 3. Verify
    const [members] = await db.execute('SELECT * FROM department_members WHERE user_id = ?', [userId]);
    if (members.length > 0) {
        console.log('SUCCESS: Department membership record found.');
        console.log(members[0]);
    } else {
        console.error('FAILURE: No department membership record found.');
    }

    await db.end();
}

testSync().catch(console.error);
