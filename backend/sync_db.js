const db = require('./db');
const fs = require('fs');

async function run() {
    try {
        console.log('Starting sync...');
        const [depts] = await db.query('SELECT id, name, organization_id FROM departments');
        console.log(`Fetched ${depts.length} departments`);

        const [students] = await db.query("SELECT id, name, department FROM users WHERE role = 'STUDENT'");
        console.log(`Fetched ${students.length} students`);

        for (const s of students) {
            console.log(`Checking student ${s.name} (ID ${s.id})`);
            const [existing] = await db.query('SELECT 1 FROM department_members WHERE user_id = ?', [s.id]);

            if (existing.length === 0) {
                let targetDeptId = null;
                const deptStr = (s.department || '').toLowerCase();

                if (deptStr.includes('medicine')) targetDeptId = 1;
                else if (s.department === 'MBBS') targetDeptId = 9;
                else if (deptStr.includes('pediatrics')) targetDeptId = 4;
                else if (s.department === 'MBBS, MD.') targetDeptId = 9;

                if (targetDeptId) {
                    const dept = depts.find(d => d.id === targetDeptId);
                    if (dept) {
                        const orgId = dept.organization_id;
                        await db.query('INSERT INTO department_members (organization_id, department_id, user_id, member_role, is_primary) VALUES (?, ?, ?, \'STUDENT\', 1)', [orgId, targetDeptId, s.id]);
                        console.log(`Linked ${s.name} to Dept ${targetDeptId}`);
                    }
                } else {
                    console.log(`Could not map department for ${s.name}: ${s.department}`);
                }
            } else {
                console.log('Already linked.');
            }
        }
        console.log('Sync complete.');
    } catch (e) {
        console.error('Error during sync:', e);
    } finally {
        process.exit(0);
    }
}

run();
