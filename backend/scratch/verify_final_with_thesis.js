const db = require('../db');
const user = { id: 242, role: 'HOD' };

const whereClauseForSource = (sourceTableAlias, studentTableAlias, modIdField = 'moderator_id') => {
    let filters = [];
    let params = [];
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
    ['logs', '', 'LOG', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'NULL', hasCreatedAt: false, hasSubmissionDate: true }],
    ['lecture_attend_logs', 'L_', 'LECTURE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['guest_lecture_logs', 'GL_', 'GUEST', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['group_discussion_logs', 'GD_', 'GD', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true }],
    ['cme_logs', 'CME_', 'CME', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['bcbr_logs', 'BCBR_', 'BCBR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['workshop_logs', 'WS_', 'WORKSHOP', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['seminar_logs', 'SEM_', 'SEMINAR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true }],
    ['journal_club_logs', 'JC_', 'JOURNAL', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true }],
    ['case_presentation_logs', 'CP_', 'CASE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'presented_attended', hasCreatedAt: true }],
    ['teaching_activity_logs', 'TA_', 'TEACHING', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true }],
    ['clinical_activity_logs', 'CA_', 'CLINICAL', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'patient_name', hasRemarks: false, hasCreatedAt: true }],
    ['lab_activity_logs', 'LAB_', 'LAB', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasRemarks: false, hasCreatedAt: true }],
    ['field_work_logs', 'FW_', 'FIELDWORK', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasRemarks: false, hasCreatedAt: true }],
    ['health_camp_logs', 'HC_', 'HEALTHCAMP', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'title', hasRemarks: false, hasCreatedAt: true }],
    ['rotation_posting_logs', 'ROT_', 'ROTATION', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'rotation_department', dateField: 'start_date', hasRemarks: false, hasCreatedAt: true }],
    ['drp_logs', 'DRP_', 'DRP', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'hospital_name', dateField: 'start_date', hasRemarks: false, hasCreatedAt: true }]
];

async function test() {
    let allQueries = [];
    let allParams = [];
    for (const args of tables) {
        const { query, params, table } = buildQuery(...args);
        try {
            await db.query(query, params);
            console.log(`PASS: ${table}`);
            allQueries.push(`(${query})`);
            allParams.push(...params);
        } catch (e) {
            console.log(`FAIL: ${table} - ${e.message}`);
        }
    }

    // Thesis test
    const thesisRes = whereClauseForSource('te', 'stu');
    const thesisQuery = `
        SELECT CAST(CONCAT('T_', te.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id, 
               CAST('THESIS' AS CHAR) COLLATE utf8mb4_unicode_ci as entry_source, 
               CAST('THESIS' AS CHAR) COLLATE utf8mb4_unicode_ci as log_type, 
               tt.student_id, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as activity_id,
               NULL as section_id,
               CAST(usr.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name, 
               stu.department_id, 
               CAST(te.start_date AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
               CAST(te.status AS CHAR) COLLATE utf8mb4_unicode_ci as status, 
               CAST('Thesis/Synopsis' AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name, 
               CAST(tt.topic_name AS CHAR) COLLATE utf8mb4_unicode_ci as topic, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as subject_name, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as department_name, 
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as section_name, 
               CAST('Thesis' AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name_ref,
               CAST(usr.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email, 
               CAST(stu.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch, 
               CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
               CAST(te.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks, 
               NULL as approval_date, 
               te.created_at as submission_date,
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_id,
               CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_name
        FROM thesis_entries te
        JOIN thesis_topics tt ON te.thesis_topic_id = tt.id
        LEFT JOIN users usr ON tt.student_id = usr.id
        LEFT JOIN students stu ON tt.student_id = stu.user_id
        LEFT JOIN departments dept ON stu.department_id = dept.id
        ${thesisRes.clause.replace(/te\.student_id/g, 'tt.student_id')}
    `;
    try {
        await db.query(thesisQuery, thesisRes.params);
        console.log(`PASS: thesis_entries`);
        allQueries.push(`(${thesisQuery})`);
        allParams.push(...thesisRes.params);
    } catch (e) {
        console.log(`FAIL: thesis_entries - ${e.message}`);
    }

    if (allQueries.length === tables.length + 1) {
        console.log('--- TESTING FULL UNION ---');
        try {
            const finalQuery = allQueries.join(' UNION ALL ');
            const [rows] = await db.query(finalQuery, allParams);
            console.log(`UNION PASS: Fetched ${rows.length} rows`);
        } catch (e) {
            console.log(`UNION FAIL: ${e.message}`);
        }
    }

    process.exit(0);
}
test();
