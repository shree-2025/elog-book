const db = require('./db');

async function fixMissingStudents() {
    console.log('Fixing Student 7 and 10 assignment to Faculty 78...');
    
    try {
        // Find Student 7 and 10 IDs
        const [students] = await db.query("SELECT id, email FROM users WHERE email IN ('student7@ss.com', 'student10@ss.com')");
        
        for (const student of students) {
            console.log(`Processing ${student.email} (ID: ${student.id})...`);
            
            // 1. Update students table
            await db.query("UPDATE students SET faculty_id = 78 WHERE user_id = ?", [student.id]);
            
            // 2. Update department_members table
            await db.query("UPDATE department_members SET mentor_id = 78 WHERE user_id = ?", [student.id]);
            
            console.log(`✅ Fixed mapping for ${student.email}`);
        }
        
        console.log('Database fix complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error fixing students:', error);
        process.exit(1);
    }
}

fixMissingStudents();
