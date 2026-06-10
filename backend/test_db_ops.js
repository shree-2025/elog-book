const db = require('./db');
const bcrypt = require('bcrypt');

async function testOps() {
    try {
        console.log('Starting test...');

        // 1. Create/Update User
        let userId;
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', ['test@example.com']);
        const hashedPassword = await bcrypt.hash('password', 10);

        if (users.length === 0) {
            console.log('Creating test user...');
            const [res] = await db.query("INSERT INTO users (name, email, password, role) VALUES ('Test Student', 'test@example.com', ?, 'STUDENT')", [hashedPassword]);
            userId = res.insertId;
        } else {
            console.log('Updating existing user password...');
            userId = users[0].id;
            await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);
        }

        // 2. Create Log (Mimic logController.createLog)
        console.log('Creating log...');
        const logData = {
            student_id: userId,
            student_name: 'Test Student',
            department: 'General Medicine',
            competency_code: 'COMP001',
            activity_type: 'CLINICAL',
            participation_level: 'PERFORMED',
            date: '2023-10-27',
            duration_minutes: 60,
            case_description: 'Test Case'
        };

        const [logRes] = await db.query(
            'INSERT INTO logs (student_id, student_name, department, competency_code, activity_type, participation_level, date, duration_minutes, case_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [logData.student_id, logData.student_name, logData.department, logData.competency_code, logData.activity_type, logData.participation_level, logData.date, logData.duration_minutes, logData.case_description]
        );
        const logId = logRes.insertId;
        console.log('Log created with ID:', logId);

        // 3. Fetch Logs (Mimic logController.getLogs)
        console.log('Fetching logs...');
        const [logs] = await db.query('SELECT * FROM logs WHERE student_id = ?', [userId]);
        console.log('Fetched Logs:', logs);

        if (logs.length > 0) {
            console.log('SUCCESS: Logs fetched successfully.');
        } else {
            console.log('FAILURE: No logs found.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

testOps();
