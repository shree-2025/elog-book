const db = require('./db');

async function verifyRefactor() {
    try {
        console.log('--- Post-Refactor Verification ---');
        
        // 1. Verify Schema
        const [schema] = await db.query("DESCRIBE logs");
        const hasTitle = schema.some(c => c.Field === 'title');
        const hasActivityType = schema.some(c => c.Field === 'activity_type');
        const hasParticipationLevel = schema.some(c => c.Field === 'participation_level');
        
        console.log(`Has 'title' column: ${hasTitle}`);
        console.log(`Has 'activity_type' column (deprecated): ${hasActivityType}`);
        console.log(`Has 'participation_level' column (deprecated): ${hasParticipationLevel}`);

        if (!hasTitle || hasActivityType || hasParticipationLevel) {
            console.error('Schema verification failed!');
        } else {
            console.log('Schema verification passed.');
        }

        // 2. Test Fetching
        const [logs] = await db.query("SELECT id, title FROM logs LIMIT 1");
        if (logs.length > 0) {
            console.log('Successfully fetched log with new title column:', logs[0]);
        } else {
            console.log('No logs found to fetch, but query executed successfully.');
        }

        // 3. Test Insertion
        const mockLog = {
            organization_id: 1,
            student_id: 79,
            student_name: 'STUDENT',
            department: 'MBBS',
            competency_code: 'TEST1.1',
            title: 'Early Clinical Exposure',
            date: '2026-03-14',
            duration_minutes: 30,
            case_description: 'Test case after refactor',
            status: 'DRAFT'
        };

        const [insertResult] = await db.query(
            'INSERT INTO logs (organization_id, student_id, student_name, department, competency_code, title, date, duration_minutes, case_description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [mockLog.organization_id, mockLog.student_id, mockLog.student_name, mockLog.department, mockLog.competency_code, mockLog.title, mockLog.date, mockLog.duration_minutes, mockLog.case_description, mockLog.status]
        );
        console.log('Successfully inserted new log with title:', insertResult.insertId);

        // 4. Cleanup test log
        await db.query('DELETE FROM logs WHERE id = ?', [insertResult.insertId]);
        console.log('Test log cleaned up.');

    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        process.exit(0);
    }
}

verifyRefactor();
