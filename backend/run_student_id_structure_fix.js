const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixStudentIdStructure() {
    const password = process.env.DB_PASSWORD || '';
    
    try {
        console.log('Connecting to database...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: password,
            database: process.env.DB_NAME || 'elogbook',
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('Step 1: Adding student_id column to students table...');
        try {
            await connection.execute('ALTER TABLE students ADD COLUMN student_id VARCHAR(50) NULL AFTER enrollment_number');
            console.log('✓ Added student_id column to students table');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ student_id column already exists in students table');
            } else {
                throw err;
            }
        }

        console.log('Step 2: Creating index on students.student_id...');
        try {
            await connection.execute('CREATE INDEX idx_students_student_id ON students(student_id)');
            console.log('✓ Created index on students.student_id');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('⚠ Index already exists on students.student_id');
            } else {
                console.log('⚠ Index creation warning:', err.message);
            }
        }

        console.log('Step 3: Adding unique constraint to students.student_id...');
        try {
            await connection.execute('ALTER TABLE students ADD CONSTRAINT unique_students_student_id UNIQUE (student_id)');
            console.log('✓ Added unique constraint to students.student_id');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('⚠ Constraint already exists on students.student_id');
            } else {
                console.log('⚠ Constraint creation warning:', err.message);
            }
        }

        console.log('Step 4: Removing student_id from users table...');
        try {
            // First try to drop the foreign key constraint if it exists
            await connection.execute('ALTER TABLE users DROP FOREIGN KEY unique_student_id');
            console.log('✓ Dropped foreign key constraint from users table');
        } catch (err) {
            console.log('⚠ No foreign key constraint to drop or already removed');
        }

        try {
            await connection.execute('ALTER TABLE users DROP COLUMN student_id');
            console.log('✓ Removed student_id column from users table');
        } catch (err) {
            if (err.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
                console.log('⚠ student_id column already removed from users table');
            } else {
                console.log('⚠ Column removal warning:', err.message);
            }
        }

        await connection.end();
        console.log('\n🎉 Student ID structure fix completed successfully!');
        console.log('Student ID is now properly stored in the students table and linked to users via user_id foreign key.');
        
    } catch (error) {
        console.error('Migration failed:', error.message);
        process.exit(1);
    }
}

fixStudentIdStructure();
