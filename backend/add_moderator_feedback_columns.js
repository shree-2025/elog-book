const mysql = require('mysql2/promise');
const fs = require('fs');

async function addModeratorFeedbackColumns() {
    let connection;
    
    try {
        // Read database configuration
        const dbConfig = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
        
        // Create database connection
        connection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            database: dbConfig.database,
            multipleStatements: true
        });

        console.log('🔧 Adding moderator and feedback columns to logs table...\n');

        // Check if columns already exist
        const [columns] = await connection.execute(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'logs' 
            AND COLUMN_NAME IN ('moderator', 'feedback')
        `, [dbConfig.database]);

        const existingColumns = columns.map(col => col.COLUMN_NAME);
        
        if (existingColumns.includes('moderator')) {
            console.log('  ℹ️  moderator column already exists');
        } else {
            console.log('  ➕ Adding moderator column...');
            await connection.execute(`
                ALTER TABLE logs 
                ADD COLUMN moderator TEXT NULL 
                AFTER setting
            `);
            console.log('  ✅ moderator column added successfully');
        }

        if (existingColumns.includes('feedback')) {
            console.log('  ℹ️  feedback column already exists');
        } else {
            console.log('  ➕ Adding feedback column...');
            await connection.execute(`
                ALTER TABLE logs 
                ADD COLUMN feedback TEXT NULL 
                AFTER moderator
            `);
            console.log('  ✅ feedback column added successfully');
        }

        console.log('\n🎉 Database schema updated successfully!');
        console.log('📝 The moderator and feedback fields should now work properly for Group Discussion activities.');

    } catch (error) {
        console.error('❌ Error adding columns:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

addModeratorFeedbackColumns();
