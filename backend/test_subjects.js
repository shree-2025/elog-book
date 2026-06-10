const db = require('./db');

async function testSubjects() {
    try {
        console.log('Testing subjects for department 6...');
        const [rows] = await db.query('SELECT * FROM subjects WHERE department_id = ?', [6]);
        console.log(`Found ${rows.length} subjects.`);
        if (rows.length > 0) {
            console.log('Sample subject:', rows[0].name);
        }
    } catch (error) {
        console.error('Test Subjects Error:', error);
    } finally {
        process.exit();
    }
}

testSubjects();
