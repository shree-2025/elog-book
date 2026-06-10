const db = require('./db');

async function check() {
    try {
        const userId = 58; // DEMO FACULTY
        const role = 'FACULTY';

        console.log('--- Simulating NEW fail-closed getUsers (ID 58, FACULTY) ---');
        let query = 'SELECT id, name, email, role, department FROM users';
        let whereClauses = [];
        let params = [];

        if (role === 'FACULTY') {
            whereClauses.push('id IN (SELECT user_id FROM department_members WHERE mentor_id = ?) AND role = "STUDENT"');
            params.push(userId);
        } else {
            // fail-closed simulation
            console.log('UNHANDLED ROLE');
            return;
        }

        if (whereClauses.length > 0) {
            query += ' WHERE ' + whereClauses.join(' AND ');
        }

        console.log('Query:', query);
        console.log('Params:', params);

        const [rows] = await db.query(query, params);
        console.log('Results:', JSON.stringify(rows, null, 2));

        console.log('\n--- Simulating UNKNOWN role (Fail-Closed) ---');
        const unknownRole = 'SOME_OTHER_ROLE';
        if (['ADMIN', 'HOD', 'FACULTY'].includes(unknownRole)) {
            console.log('Handled');
        } else {
            console.log('Fail-closed: returns empty');
        }

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
