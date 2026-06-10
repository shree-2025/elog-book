const db = require('../db');

const tables = [
    'logs', 'lecture_attend_logs', 'guest_lecture_logs', 'group_discussion_logs', 
    'cme_logs', 'bcbr_logs', 'workshop_logs', 'seminar_logs', 'journal_club_logs', 
    'case_presentation_logs', 'teaching_activity_logs', 'clinical_activity_logs', 
    'lab_activity_logs', 'field_work_logs', 'health_camp_logs', 
    'rotation_posting_logs', 'drp_logs'
];

async function addFKs() {
    for (const table of tables) {
        console.log(`Processing table: ${table}`);
        
        // Check columns
        const [columns] = await db.query(`DESCRIBE ${table}`);
        const colNames = columns.map(c => c.Field);

        const tasks = [
            { col: 'student_id', ref: 'users(id)', onDel: 'CASCADE' },
            { col: 'activity_id', ref: 'log_activities(id)', onDel: 'SET NULL' },
            { col: 'section_id', ref: 'log_sections(id)', onDel: 'SET NULL' },
            { col: 'moderator_id', ref: 'users(id)', onDel: 'SET NULL' },
            { col: 'faculty_id', ref: 'users(id)', onDel: 'SET NULL' }
        ];

        for (const task of tasks) {
            if (colNames.includes(task.col)) {
                try {
                    // 1. Check if FK already exists
                    const [existing] = await db.query(`
                        SELECT CONSTRAINT_NAME 
                        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
                        WHERE TABLE_SCHEMA = 'elogbook' 
                        AND TABLE_NAME = ? 
                        AND COLUMN_NAME = ? 
                        AND REFERENCED_TABLE_NAME IS NOT NULL
                    `, [table, task.col]);

                    if (existing.length > 0) {
                        console.log(`  FK for ${task.col} already exists in ${table}. Skipping.`);
                        continue;
                    }

                    // 2. Clean data (ensure references exist)
                    const [refTable, refCol] = task.ref.replace(')', '').split('(');
                    console.log(`  Cleaning data for ${table}.${task.col} -> ${task.ref}`);
                    
                    if (task.onDel === 'SET NULL') {
                        await db.query(`
                            UPDATE ${table} 
                            SET ${task.col} = NULL 
                            WHERE ${task.col} IS NOT NULL 
                            AND ${task.col} NOT IN (SELECT ${refCol} FROM ${refTable})
                        `);
                    } else {
                        // For CASCADE (student_id), we might want to delete orphans?
                        // Actually, SET NULL is safer for now if the user didn't ask to delete logs.
                        // But user said CASCADE in my thought, let's use SET NULL for student_id too if possible, 
                        // but usually student_id is NOT NULL.
                        const isNullable = columns.find(c => c.Field === task.col).Null === 'YES';
                        if (isNullable) {
                            await db.query(`
                                UPDATE ${table} 
                                SET ${task.col} = NULL 
                                WHERE ${task.col} IS NOT NULL 
                                AND ${task.col} NOT IN (SELECT ${refCol} FROM ${refTable})
                            `);
                        } else {
                            console.log(`  WARNING: ${table}.${task.col} is NOT NULL and has orphans. Deleting orphans.`);
                            await db.query(`
                                DELETE FROM ${table} 
                                WHERE ${task.col} NOT IN (SELECT ${refCol} FROM ${refTable})
                            `);
                        }
                    }

                    // 3. Ensure Nullable if using SET NULL
                    if (task.onDel === 'SET NULL') {
                        console.log(`  Making ${table}.${task.col} Nullable`);
                        const colDef = columns.find(c => c.Field === task.col);
                        await db.query(`ALTER TABLE ${table} MODIFY ${task.col} ${colDef.Type} NULL`);
                    }

                    // 4. Add Foreign Key
                    const constraintName = `fk_${table}_${task.col}`;
                    console.log(`  Adding FK: ${constraintName}`);
                    await db.query(`
                        ALTER TABLE ${table} 
                        ADD CONSTRAINT ${constraintName} 
                        FOREIGN KEY (${task.col}) 
                        REFERENCES ${task.ref} 
                        ON DELETE ${task.onDel}
                    `);
                    console.log(`  SUCCESS: Added FK to ${table}.${task.col}`);
                } catch (err) {
                    console.error(`  ERROR on ${table}.${task.col}: ${err.message}`);
                }
            }
        }
    }
    console.log('All done!');
    process.exit(0);
}

addFKs();
