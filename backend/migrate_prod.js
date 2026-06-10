const db = require('./db');

async function migrate() {
    console.log('--- Production Database Migration ---');
    console.log('Targeting database: ' + (process.env.DB_NAME || 'elogbook'));

    try {
        // 1. Ensure organization_id exists in users table
        console.log('Step 1: Checking "organization_id" in "users" table...');
        const [userCols] = await db.query('SHOW COLUMNS FROM users LIKE "organization_id"');
        if (userCols.length === 0) {
            console.log('Adding "organization_id" to "users"...');
            // Check if organizations table exists first
            const [orgTable] = await db.query('SHOW TABLES LIKE "organizations"');
            if (orgTable.length === 0) {
                console.log('Creating "organizations" table first...');
                await db.query(`
                    CREATE TABLE organizations (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        name VARCHAR(255) NOT NULL,
                        code VARCHAR(50) NOT NULL UNIQUE,
                        type ENUM('UNIVERSITY', 'COLLEGE', 'HOSPITAL', 'TRAINING_CENTER') DEFAULT 'COLLEGE',
                        is_active BOOLEAN DEFAULT TRUE,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                 `);
                await db.query("INSERT INTO organizations (name, code) VALUES ('Default Organization', 'DEF')");
            }
            await db.query('ALTER TABLE users ADD COLUMN organization_id INT NOT NULL DEFAULT 1 AFTER id');
            await db.query('ALTER TABLE users ADD CONSTRAINT fk_user_org FOREIGN KEY (organization_id) REFERENCES organizations(id)');
            console.log('Column "organization_id" added successfully.');
        } else {
            console.log('"organization_id" already exists.');
        }

        // 2. Ensure organization_id exists in departments table
        console.log('Step 2: Checking "organization_id" in "departments" table...');
        const [deptCols] = await db.query('SHOW COLUMNS FROM departments LIKE "organization_id"');
        if (deptCols.length === 0) {
            console.log('Adding "organization_id" to "departments"...');
            await db.query('ALTER TABLE departments ADD COLUMN organization_id INT NOT NULL DEFAULT 1 AFTER id');
            await db.query('ALTER TABLE departments ADD CONSTRAINT fk_dept_org FOREIGN KEY (organization_id) REFERENCES organizations(id)');
            console.log('Column "organization_id" added to "departments" successfully.');
        } else {
            console.log('"organization_id" in "departments" already exists.');
        }

        // 3. Ensure organization_id exists in logs table
        console.log('Step 3: Checking "organization_id" in "logs" table...');
        const [logCols] = await db.query('SHOW COLUMNS FROM logs LIKE "organization_id"');
        if (logCols.length === 0) {
            console.log('Adding "organization_id" to "logs"...');
            await db.query('ALTER TABLE logs ADD COLUMN organization_id INT NOT NULL DEFAULT 1 AFTER id');
            await db.query('ALTER TABLE logs ADD CONSTRAINT fk_logs_org FOREIGN KEY (organization_id) REFERENCES organizations(id)');
            console.log('Column "organization_id" added to "logs" successfully.');
        } else {
            console.log('"organization_id" in "logs" already exists.');
        }

        // 4. Ensure mentor_id exists in department_members table
        console.log('Step 4: Checking "mentor_id" in "department_members" table...');
        const [dmCols] = await db.query('SHOW COLUMNS FROM department_members LIKE "mentor_id"');
        if (dmCols.length === 0) {
            console.log('Adding "mentor_id" to "department_members"...');
            await db.query('ALTER TABLE department_members ADD COLUMN mentor_id INT NULL AFTER is_primary');
            await db.query('ALTER TABLE department_members ADD CONSTRAINT fk_dm_mentor FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE SET NULL');
            console.log('Column "mentor_id" added successfully.');
        } else {
            console.log('"mentor_id" already exists.');
        }

        // 5. Ensure status column exists in users (for suspension feature)
        console.log('Step 5: Checking "status" in "users" table...');
        const [statusCols] = await db.query('SHOW COLUMNS FROM users LIKE "status"');
        if (statusCols.length === 0) {
            console.log('Adding "status" to "users"...');
            await db.query("ALTER TABLE users ADD COLUMN status ENUM('ACTIVE', 'INVITED', 'SUSPENDED') DEFAULT 'ACTIVE' AFTER is_password_changed");
            console.log('Column "status" added successfully.');
        } else {
            console.log('"status" already exists.');
        }

        console.log('--- Migration Successful ---');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        console.error('\nIMPORTANT: If you are running this against production, ensure your .env file is configured with production credentials.');
        process.exit(1);
    }
}

migrate();
