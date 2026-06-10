const db = require('./db');

async function run() {
    try {
        console.log('Standardizing departments...');
        await db.query('UPDATE departments SET name = ? WHERE id = 1', ['General Medicine']);
        await db.query('UPDATE departments SET name = ? WHERE id = 2', ['General Surgery']);
        await db.query('UPDATE departments SET name = ? WHERE id = 4', ['Pediatrics']);
        await db.query('UPDATE departments SET name = ? WHERE id = 9', ['MBBS, MD.']);

        console.log('Standardizing users...');
        await db.query('UPDATE users SET department = ? WHERE department IN (?, ?, ?)', ['General Medicine', 'general medical', 'General Med', 'General Medicine']);
        await db.query('UPDATE users SET department = ? WHERE department IN (?, ?, ?)', ['MBBS, MD.', 'MBBS', 'MBBS MD', 'MBBS, MD.']);
        await db.query('UPDATE users SET department = ? WHERE department IN (?, ?)', ['Pediatrics', 'pediatrics', 'Pediatrics']);

        console.log('Users and departments standardized.');
    } catch (e) {
        console.error('Error:', e);
    } finally {
        process.exit(0);
    }
}

run();
