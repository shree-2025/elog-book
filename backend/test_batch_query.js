const db = require('./db');

async function testQuery() {
    try {
        const query = `
            SELECT 
                u.id, u.name, u.email, u.role, u.status,
                (SELECT batch FROM students WHERE user_id = u.id) as batch
            FROM users u
            WHERE u.role = "STUDENT"
            LIMIT 5
        `;
        const [users] = await db.query(query);
        console.log('Test Query Results:', JSON.stringify(users, null, 2));
    } catch (error) {
        console.error('Test Query failed:', error);
    } finally {
        process.exit();
    }
}

testQuery();
