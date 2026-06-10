const db = require('./db');

async function testHOD() {
    let query = `
        SELECT l.*, 
               s.name as subject_name, 
               c.competency_name as competency_description,
               c.id as competency_id_ref,
               d.name as department_name,
               ls.name as section_name
        FROM logs l
        LEFT JOIN subjects s ON l.subject_id = s.id
        LEFT JOIN competencies c ON l.competency_id = c.id
        LEFT JOIN departments d ON l.department_id = d.id
        LEFT JOIN log_sections ls ON l.section_id = ls.id
        JOIN students stu ON l.student_id = stu.user_id
        WHERE stu.department_id = (SELECT id FROM departments WHERE hod_id = 131 LIMIT 1)
    `;
    try {
        await db.query(query);
        console.log("HOD QUERY WORKS NATIVELY!");
    } catch (e) {
        console.error("HOD QUERY FAIL:", e.message);
    }
}
testHOD().then(() => process.exit(0)).catch(() => process.exit(1));
