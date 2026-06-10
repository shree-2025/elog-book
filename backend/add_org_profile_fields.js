const db = require('./db');

async function migrate() {
    console.log('--- Organization Profile Schema Update ---');
    try {
        const columns = [
            { name: 'university_name', definition: 'VARCHAR(255) NULL' },
            { name: 'affiliation', definition: 'VARCHAR(255) NULL' },
            { name: 'contact_email', definition: 'VARCHAR(255) NULL' },
            { name: 'contact_phone', definition: 'VARCHAR(20) NULL' },
            { name: 'address', definition: 'TEXT NULL' },
            { name: 'timezone', definition: 'VARCHAR(100) DEFAULT "Asia/Kolkata"' },
            { name: 'registration_number', definition: 'VARCHAR(100) NULL' },
            { name: 'logo_url', definition: 'VARCHAR(500) NULL' }
        ];

        for (const col of columns) {
            const [rows] = await db.query('SHOW COLUMNS FROM organizations LIKE ?', [col.name]);
            if (rows.length === 0) {
                console.log(`Adding column "${col.name}" to "organizations"...`);
                await db.query(`ALTER TABLE organizations ADD COLUMN ${col.name} ${col.definition}`);
            } else {
                console.log(`Column "${col.name}" already exists.`);
            }
        }

        console.log('--- Migration successful ---');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
