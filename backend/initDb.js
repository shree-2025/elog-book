const db = require('./db');
const fs = require('fs');
const path = require('path');

async function initDb() {
    try {
        // Drop tables to ensure clean state
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.query('DROP TABLE IF EXISTS audit_trails');
        await db.query('DROP TABLE IF EXISTS logs');
        await db.query('DROP TABLE IF EXISTS users');
        await db.query('SET FOREIGN_KEY_CHECKS = 1');

        const schemaRequests = ['schema.sql', 'schema_logs.sql'];

        for (const schemaFile of schemaRequests) {
            console.log(`Executing ${schemaFile}...`);
            const schema = fs.readFileSync(path.join(__dirname, schemaFile), 'utf8');
            const statements = schema.split(';').filter(stmt => stmt.trim());

            for (const statement of statements) {
                if (statement.trim()) {
                    await db.query(statement);
                }
            }
        }

        console.log('Database initialized successfully with all schemas.');
        process.exit(0);
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

initDb();
