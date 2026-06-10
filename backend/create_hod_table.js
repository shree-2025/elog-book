const mysql = require('mysql2/promise');
require('dotenv').config();

async function createHodTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'elogbook'
    });

    try {
        console.log('Creating HOD table...');
        
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS hod (
                id INT AUTO_INCREMENT PRIMARY KEY,
                organization_id INT NOT NULL,
                department_id INT NOT NULL,
                user_id INT NOT NULL UNIQUE,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
                FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_hod_org (organization_id),
                INDEX idx_hod_dept (department_id),
                INDEX idx_hod_user (user_id)
            )
        `);
        
        console.log('HOD table created successfully!');
        
        // Migrate existing HODs
        const [existingHods] = await connection.execute(`
            SELECT u.id, u.organization_id, dm.department_id, u.name, u.email, u.created_at
            FROM users u
            JOIN department_members dm ON u.id = dm.user_id
            WHERE u.role = 'HOD' AND dm.is_primary = TRUE
        `);
        
        for (const hod of existingHods) {
            await connection.execute(`
                INSERT IGNORE INTO hod (organization_id, department_id, user_id, name, email, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [hod.organization_id, hod.department_id, hod.id, hod.name, hod.email, hod.created_at]);
        }
        
        console.log(`Migrated ${existingHods.length} existing HODs to the new table.`);
        
    } catch (error) {
        console.error('Error creating HOD table:', error);
    } finally {
        await connection.end();
    }
}

createHodTable();
