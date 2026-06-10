const pool = require('./db');

async function migrate() {
    try {
        console.log('Starting migration: Creating batches table...');
        
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS batches (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL UNIQUE,
                status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        await pool.query(createTableQuery);
        console.log('Table "batches" created successfully.');

        // Insert some default batches if none exist
        const [rows] = await pool.query('SELECT COUNT(*) as count FROM batches');
        if (rows[0].count === 0) {
            console.log('Inserting default batches...');
            const defaultBatches = ['2023-2024', '2024-2025', '2025-2026', '2026-2027'];
            for (const batch of defaultBatches) {
                await pool.query('INSERT INTO batches (name) VALUES (?)', [batch]);
            }
            console.log('Default batches inserted.');
        }

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
