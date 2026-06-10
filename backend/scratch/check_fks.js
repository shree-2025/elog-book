const db = require('../db');

const tables = [
    'logs', 'lecture_attend_logs', 'guest_lecture_logs', 'group_discussion_logs', 
    'cme_logs', 'bcbr_logs', 'workshop_logs', 'seminar_logs', 'journal_club_logs', 
    'case_presentation_logs', 'teaching_activity_logs', 'clinical_activity_logs', 
    'lab_activity_logs', 'field_work_logs', 'health_camp_logs', 
    'rotation_posting_logs', 'drp_logs'
];

async function check() {
    const [rows] = await db.query(`
        SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME 
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
        WHERE TABLE_SCHEMA = 'elogbook' 
        AND REFERENCED_TABLE_NAME IS NOT NULL 
        AND TABLE_NAME IN (${tables.map(t => `'${t}'`).join(',')})
    `);

    const map = {};
    tables.forEach(t => map[t] = []);
    rows.forEach(r => {
        map[r.TABLE_NAME].push(`${r.COLUMN_NAME} -> ${r.REFERENCED_TABLE_NAME}`);
    });

    console.log(JSON.stringify(map, null, 2));
    process.exit(0);
}

check();
