const db = require('./db');
async function checkStudents() {
    try {
        const [studentsCols] = await db.query('SHOW COLUMNS FROM students');
        console.log(JSON.stringify(studentsCols, null, 2));
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}
checkStudents();
