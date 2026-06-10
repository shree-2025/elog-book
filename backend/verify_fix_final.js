const db = require('./db');

async function testFix() {
    try {
        console.log('--- Testing Fix ---');

        // Use an existing student ID. From previous steps, let's try to find one.
        const [users] = await db.query('SELECT id, name, role FROM users WHERE role = "STUDENT" LIMIT 1');
        if (users.length === 0) {
            console.error('No student found to test with.');
            process.exit(1);
        }

        const student = users[0];
        console.log(`Using student: ${student.name} (ID: ${student.id})`);

        const logData = {
            organization_id: 1,
            student_id: student.id,
            student_name: student.name,
            department: 'General Medicine',
            competency_code: 'TEST_FIX',
            activity_type: 'CLINICAL',
            participation_level: 'OBSERVED',
            date: new Date().toISOString().split('T')[0],
            duration_minutes: 30,
            case_description: 'Test case for 500 fixed',
            status: 'DRAFT'
        };

        console.log('Inserting test log...');
        const [result] = await db.query(
            'INSERT INTO logs (organization_id, student_id, student_name, department, competency_code, activity_type, participation_level, date, duration_minutes, case_description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [logData.organization_id, logData.student_id, logData.student_name, logData.department, logData.competency_code, logData.activity_type, logData.participation_level, logData.date, logData.duration_minutes, logData.case_description, logData.status]
        );

        const logId = result.insertId;
        console.log('Log created successfully with ID:', logId);

        // Audit Trail
        console.log('Inserting audit trail...');
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [1, 'CREATE', logId, 'LOG', student.id, 'STUDENT', 'Test audit trail']
        );
        console.log('Audit trail created successfully.');

        // Cleanup
        console.log('Cleaning up test data...');
        await db.query('DELETE FROM audit_trails WHERE entity_id = ? AND entity_type = "LOG"', [logId]);
        await db.query('DELETE FROM logs WHERE id = ?', [logId]);
        console.log('Cleanup complete.');

        console.log('VERIFICATION SUCCESSFUL');
        process.exit(0);
    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
}

testFix();
