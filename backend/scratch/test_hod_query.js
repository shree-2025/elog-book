const db = require('../db');

async function test() {
    const userId = 271; // Dr. Shashi Munjal
    const studentId = 277; // Amit Ingole

    const query = `
        SELECT 
            l.id, l.status, usr.name as student_name, stu.department_id
        FROM lecture_attend_logs l
        LEFT JOIN users usr ON l.student_id = usr.id
        LEFT JOIN students stu ON l.student_id = stu.user_id
        WHERE (
            stu.department_id = (SELECT id FROM departments WHERE hod_id = ? LIMIT 1)
            OR stu.faculty_id = ?
            OR l.moderator_id = ?
        ) AND l.status != "DRAFT"
    `;
    const params = [userId, userId, userId];

    const [rows] = await db.query(query, params);
    console.log('Result for lecture_attend_logs:', rows);

    process.exit(0);
}

test();
