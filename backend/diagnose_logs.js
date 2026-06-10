const db = require('./db');

async function check() {
    try {
        console.log('--- Diagnostic Report ---');

        // 1. Students without mentors
        const [orphanedStudents] = await db.query(`
            SELECT u.id, u.name, u.department, dm.department_id 
            FROM users u 
            JOIN department_members dm ON u.id = dm.user_id 
            WHERE u.role = 'STUDENT' AND dm.mentor_id IS NULL
        `);
        console.log('\nStudents Missing Mentor Assignment:', orphanedStudents.length);
        console.table(orphanedStudents);

        // 2. Logs by student mapping
        const [logStats] = await db.query(`
            SELECT u.name, u.role, dm.mentor_id, COUNT(l.id) as log_count
            FROM logs l
            JOIN users u ON l.student_id = u.id
            LEFT JOIN department_members dm ON u.id = dm.user_id
            GROUP BY u.id, dm.mentor_id
        `);
        console.log('\nLog Statistics by Student Assignment:');
        console.table(logStats);

        // 3. Faculty in departments
        const [faculty] = await db.query(`
            SELECT u.id, u.name, dm.department_id 
            FROM users u 
            JOIN department_members dm ON u.id = dm.user_id 
            WHERE u.role = 'FACULTY'
        `);
        console.log('\nAvailable Faculty for Assignment:', faculty.length);
        console.table(faculty);

    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}

check();
