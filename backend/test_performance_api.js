const db = require('./db');

async function testPerformance() {
    try {
        console.log('Testing Performance DB Constraints...');
        
        // Find Faculty Med
        const [facs] = await db.query(`SELECT id, organization_id FROM users WHERE email='faculty.med@example.com'`);
        if (!facs.length) throw new Error("Faculty Med not found");
        const faculty = facs[0];

        // Find Student Med
        const [studs] = await db.query(`SELECT id FROM users WHERE email='student.med@example.com'`);
        if (!studs.length) throw new Error("Student Med not found");
        const student = studs[0];

        console.log(`Testing with Faculty ${faculty.id} and Student ${student.id}`);

        // Clean up previous checks
        await db.query(`DELETE FROM student_attendance WHERE student_id = ?`, [student.id]);
        await db.query(`DELETE FROM student_marks WHERE student_id = ?`, [student.id]);

        // 1. Insert Attendance
        console.log('Inserting Attendance...');
        const [att] = await db.query(
            `INSERT INTO student_attendance (organization_id, student_id, faculty_id, academic_year, total_classes, attended_classes, month_year, remarks)
             VALUES (?, ?, ?, 'First Year', 50, 45, 'Jan 2024', 'Good')`,
             [faculty.organization_id, student.id, faculty.id]
        );
        console.log('Attendance Inserted, ID:', att.insertId);

        // Verify generated percentage
        const [savedAtt] = await db.query(`SELECT attendance_percentage FROM student_attendance WHERE id = ?`, [att.insertId]);
        console.log('Generated Percentage:', parseFloat(savedAtt[0].attendance_percentage));

        // 2. Insert Marks
        console.log('Inserting Marks...');
        const [marks] = await db.query(
            `INSERT INTO student_marks (organization_id, student_id, faculty_id, academic_year, subject, marks_obtained, total_mark, exam_type)
             VALUES (?, ?, ?, 'First Year', 'Anatomy', 85.5, 100, 'Midterm')`,
             [faculty.organization_id, student.id, faculty.id]
        );
        console.log('Marks Inserted, ID:', marks.insertId);

        console.log('Performance Tests Passed!');
        process.exit(0);

    } catch(e) {
        console.error('Test Failed:', e);
        process.exit(1);
    }
}

testPerformance();
