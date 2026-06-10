const db = require('./db');

async function run() {
    try {
        console.log('Starting mentor assignment fix...');

        // 1. Get all students with no mentor
        const [orphans] = await db.query(`
            SELECT u.id, u.name, dm.department_id 
            FROM users u
            JOIN department_members dm ON u.id = dm.user_id
            WHERE u.role = 'STUDENT' AND dm.mentor_id IS NULL
        `);

        if (orphans.length === 0) {
            console.log('No orphaned students found.');
            return;
        }

        console.log(`Found ${orphans.length} students missing mentors.`);

        // 2. Get all faculty and their departments
        const [faculty] = await db.query(`
            SELECT u.id, u.name, dm.department_id 
            FROM users u
            JOIN department_members dm ON u.id = dm.user_id
            WHERE u.role = 'FACULTY' OR u.role = 'HOD'
        `);

        // Create a map of deptId -> first found facultyId
        const facultyMap = {};
        faculty.forEach(f => {
            if (!facultyMap[f.department_id]) {
                facultyMap[f.department_id] = f.id;
            }
        });

        // 3. Update students
        let updatedCount = 0;
        for (const s of orphans) {
            const facultyId = facultyMap[s.department_id];
            if (facultyId) {
                await db.query(
                    'UPDATE department_members SET mentor_id = ? WHERE user_id = ? AND department_id = ?',
                    [facultyId, s.id, s.department_id]
                );
                console.log(`Assigned student ${s.name} (ID ${s.id}) to Faculty ID ${facultyId} in Dept ${s.department_id}`);
                updatedCount++;
            } else {
                console.log(`No faculty found for Dept ${s.department_id} (Student ${s.name})`);
            }
        }

        console.log(`Successfully assigned mentors to ${updatedCount} students.`);
    } catch (e) {
        console.error('Error:', e);
    } finally {
        process.exit(0);
    }
}

run();
