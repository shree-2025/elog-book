const db = require('./db.js');

async function migrateDatabase() {
    try {
        console.log('Checking current schema...');
        const [columns] = await db.query("SHOW COLUMNS FROM student_marks WHERE Field = 'max_marks'");
        
        if (columns.length > 0) {
            const columnType = columns[0].Type;
            console.log(`Found max_marks column with type ${columnType}. Renaming to total_mark...`);
            
            await db.query(`ALTER TABLE student_marks CHANGE max_marks total_mark ${columnType} NOT NULL DEFAULT 0.00`);
            console.log('Successfully renamed max_marks to total_mark.');
        } else {
            console.log('max_marks column not found. It might have already been renamed.');
            const [newColumns] = await db.query("SHOW COLUMNS FROM student_marks WHERE Field = 'total_mark'");
            if (newColumns.length > 0) {
                 console.log('total_mark column verification passed.');
            }
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrateDatabase();
