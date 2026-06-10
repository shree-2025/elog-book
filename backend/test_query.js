const db = require('./db');

async function check() {
    try {
        const userId = 58; // DEMO FACULTY
        const role = 'FACULTY';

        console.log('--- Simulating getUsers for ID 58 (FACULTY) ---');
        let query = 'SELECT id, name, email, role, department FROM users';
        let params = [];

        if (role === 'FACULTY') {
            query += ' WHERE id IN (SELECT user_id FROM department_members WHERE mentor_id = ?) AND role = "STUDENT"';
            params.push(userId);
        }

        console.log('Query:', query);
        console.log('Params:', params);

        const [rows] = await db.query(query, params);
        console.log('Results:', JSON.stringify(rows, null, 2));

        console.log('\n--- Checking Student 66 mentor directly ---');
        const [dm] = await db.query('SELECT user_id, mentor_id FROM department_members WHERE user_id = 66');
        console.log('Student 66 Membership:', dm);

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
