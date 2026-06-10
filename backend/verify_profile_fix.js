const db = require('./db');

async function applyFix() {
    console.log('Starting Profile API Fix Verification...');

    try {
        // 1. Check if mentor_id column exists
        const [columns] = await db.query('SHOW COLUMNS FROM department_members LIKE "mentor_id"');

        if (columns.length === 0) {
            console.log('Adding mentor_id column to department_members...');
            await db.query('ALTER TABLE department_members ADD COLUMN mentor_id INT NULL AFTER is_primary');
            await db.query('ALTER TABLE department_members ADD CONSTRAINT fk_dm_mentor FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE SET NULL');
            console.log('Column and constraint added successfully.');
        } else {
            console.log('mentor_id column already exists.');
        }

        // 2. Verify getProfile query logic with a test user ID
        // (We don't need to actually run it on a real user, just checking for syntax errors)
        const testUserId = 2; // Assuming the user mentioned above has ID 2 or similar
        console.log(`Verifying getProfile query for User ID: ${testUserId}...`);

        const [rows] = await db.query(`
            SELECT 
                u.id,
                u.name, 
                u.email, 
                u.role, 
                u.department,
                u.organization_id as organizationId,
                m.name as mentor_name
            FROM users u
            LEFT JOIN department_members dm ON u.id = dm.user_id AND dm.is_primary = 1
            LEFT JOIN users m ON dm.mentor_id = m.id
            WHERE u.id = ?
        `, [testUserId]);

        console.log('Query executed successfully. Result:', rows.length ? 'Found' : 'Not Found');

        console.log('Fix verification completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error during fix verification:', error);
        process.exit(1);
    }
}

applyFix();
