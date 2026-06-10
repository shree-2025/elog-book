const db = require('./db');

async function checkStudents() {
    const [users] = await db.query("SELECT id, name, email FROM users WHERE email IN ('student7@ss.com', 'student8@ss.com', 'student9@ss.com', 'student10@ss.com')");
    console.log('Users:', users);

    for (const user of users) {
        const [student] = await db.query('SELECT * FROM students WHERE user_id = ?', [user.id]);
        console.log(`Student details for ${user.email} (ID: ${user.id}):`, student);

        const [membership] = await db.query('SELECT * FROM department_members WHERE user_id = ?', [user.id]);
        console.log(`Membership details for ${user.email} (ID: ${user.id}):`, membership);
    }

    const [faculty] = await db.query("SELECT id, name, email FROM users WHERE id = 78");
    console.log('Target Faculty:', faculty);

    const [facultyMembership] = await db.query('SELECT * FROM department_members WHERE user_id = 78');
    console.log('Faculty Membership:', facultyMembership);

    process.exit(0);
}

checkStudents();
