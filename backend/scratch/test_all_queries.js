const db = require('../db');
const user = { id: 242, role: 'HOD' };

const whereClauseForSource = (sourceTableAlias, studentTableAlias, modIdField = 'moderator_id') => {
    let filters = [];
    let params = [];
    const modExpr = (modIdField === 'NULL' || !modIdField) ? 'NULL' : `${sourceTableAlias}.${modIdField}`;
    const hodDeptIdQuery = '(SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
    filters.push(`${studentTableAlias}.department_id = ${hodDeptIdQuery} AND ${sourceTableAlias}.status != "DRAFT"`);
    params.push(user.id);
    return { clause: filters.length > 0 ? ' WHERE ' + filters.join(' AND ') : '', params };
};

const buildQuery = (table, idPrefix, sourceName, options = {}) => {
    const {
        dateField = 'date',
        topicField = 'topic',
        modIdField = 'moderator_id',
        hasSectionId = true,
        hasSubjectId = true,
        hasDeptId = true,
        hasRemarks = true,
        hasCreatedAt = true,
        hasSubmissionDate = false,
        logTypeExpr = "'LOG'"
    } = options;

    const modExpr = (modIdField === 'NULL' || !modIdField) ? 'NULL' : `l.${modIdField}`;
    const sectionIdExpr = hasSectionId ? 'l.section_id' : 'NULL';
    const sectionNameExpr = hasSectionId ? 'ls.name' : 'NULL';
    const remarksExpr = hasRemarks ? 'l.faculty_remarks' : 'NULL';
    const approvalDateExpr = hasRemarks ? 'l.approval_date' : 'NULL';
    const submissionDateExpr = hasSubmissionDate ? 'l.submission_date' : (hasCreatedAt ? 'l.created_at' : 'NULL');
    
    const { clause, params } = whereClauseForSource('l', 'stu', modIdField);
    const idExpr = idPrefix ? `CONCAT('${idPrefix}', l.id)` : 'l.id';
    
    const modJoin = (modIdField === 'NULL' || !modIdField) ? '' : `LEFT JOIN users mod_u ON l.${modIdField} = mod_u.id`;
    const sectionJoin = hasSectionId ? 'LEFT JOIN log_sections ls ON l.section_id = ls.id' : '';
    const subjectJoin = hasSubjectId ? 'LEFT JOIN subjects sub ON l.subject_id = sub.id' : '';
    const deptJoin = hasDeptId ? 'LEFT JOIN departments dept ON l.department_id = dept.id' : '';

    const query = `
        SELECT CAST(${idExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               CAST('${sourceName}' AS CHAR) COLLATE utf8mb4_unicode_ci as entry_source, 
               CAST(${logTypeExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
               l.student_id, 
               CAST(l.activity_id AS CHAR) COLLATE utf8mb4_unicode_ci as activity_id,
               ${sectionIdExpr} as section_id,
               CAST(usr.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
               stu.department_id, 
               CAST(l.${dateField} AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
               CAST(l.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
               CAST(la.name AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
               CAST(l.${topicField} AS CHAR) COLLATE utf8mb4_unicode_ci as topic, 
               CAST(${hasSubjectId ? 'sub.name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as subject_name, 
               CAST(${hasDeptId ? 'dept.name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as department_name, 
               CAST(${sectionNameExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as section_name, 
               CAST(la.name AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name_ref,
               CAST(usr.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
               CAST(stu.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
               CAST(dept2.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
               CAST(${remarksExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
               ${approvalDateExpr} as approval_date, 
               ${submissionDateExpr} as submission_date,
               CAST(${modExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_id,
               CAST(mod_u.name AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_name
        FROM ${table} l
        ${subjectJoin}
        ${deptJoin}
        ${sectionJoin}
        LEFT JOIN log_activities la ON l.activity_id = la.id
        LEFT JOIN users usr ON l.student_id = usr.id
        LEFT JOIN students stu ON l.student_id = stu.user_id
        LEFT JOIN departments dept2 ON stu.department_id = dept2.id
        ${modJoin}
        ${(modIdField === 'NULL' || !modIdField) ? 'LEFT JOIN (SELECT NULL as name, NULL as id) mod_u ON 1=1' : ''}
        ${clause}
    `;
    return { query, params, table };
};

const tables = [
    ['logs', '', 'LOG', { hasSectionId: true, hasSubjectId: true, hasDeptId: true }],
    ['lecture_attend_logs', 'L_', 'LECTURE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL' }],
    ['guest_lecture_logs', 'GL_', 'GUEST', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL' }],
    ['group_discussion_logs', 'GD_', 'GD', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id' }],
    ['cme_logs', 'CME_', 'CME', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL' }],
    ['bcbr_logs', 'BCBR_', 'BCBR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL' }],
    ['workshop_logs', 'WS_', 'WORKSHOP', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL' }],
    ['seminar_logs', 'SEM_', 'SEMINAR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id' }],
    ['journal_club_logs', 'JC_', 'JOURNAL', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id' }],
    ['case_presentation_logs', 'CP_', 'CASE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'presented_attended' }],
    ['teaching_activity_logs', 'TA_', 'TEACHING', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id' }],
    ['clinical_activity_logs', 'CA_', 'CLINICAL', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'moderator_id', topicField: 'patient_name' }],
    ['lab_activity_logs', 'LAB_', 'LAB', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'moderator_id' }],
    ['field_work_logs', 'FW_', 'FIELDWORK', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'moderator_id' }],
    ['health_camp_logs', 'HC_', 'HEALTHCAMP', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'moderator_id' }],
    ['rotation_posting_logs', 'ROT_', 'ROTATION', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'NULL' }],
    ['drp_logs', 'DRP_', 'DRP', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'NULL' }]
];

async function test() {
    for (const args of tables) {
        const { query, params, table } = buildQuery(...args);
        try {
            await db.query(query, params);
            console.log(`PASS: ${table}`);
        } catch (e) {
            console.log(`FAIL: ${table} - ${e.message}`);
        }
    }
    process.exit(0);
}
test();
