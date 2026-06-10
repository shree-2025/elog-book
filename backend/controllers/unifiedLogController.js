const db = require('../db');
const notificationController = require('./notificationController');
exports.getLogs = async (req, res) => {
    try {
        const user = req.user;
        const { studentId: filterStudentId, mode } = req.query;
        console.log('Fetching logs for user:', user.id, 'role:', user.role, 'mode:', mode);
        const effectiveRole = (user.role === 'HOD' && mode === 'faculty') ? 'FACULTY' : user.role;

        const whereClauseForSource = (sourceTableAlias, studentTableAlias, modIdField = 'moderator_id') => {
            let filters = [];
            let params = [];

            const hasModerator = modIdField !== 'NULL' && !!modIdField;

            if (effectiveRole === 'STUDENT') {
                filters.push(`${sourceTableAlias}.student_id = ?`);
                params.push(user.id);
            } else if (effectiveRole === 'FACULTY') {
                if (!hasModerator) {
                    filters.push(`(${studentTableAlias}.faculty_id = ?)`);
                    params.push(user.id);
                } else {
                    const modExpr = `${sourceTableAlias}.${modIdField}`;
                    filters.push(`(
                        (${studentTableAlias}.faculty_id = ? AND (${modExpr} IS NULL OR ${modExpr} = '' OR ${modExpr} = 0))
                        OR ${modExpr} = ?
                    )`);
                    params.push(user.id, user.id);
                }
                filters.push(`${sourceTableAlias}.status != "DRAFT"`);
            } else if (effectiveRole === 'HOD') {
                const hodDeptIdQuery = '(SELECT id FROM departments WHERE hod_id = ? LIMIT 1)';
                if (!hasModerator) {
                    filters.push(`(
                        ${studentTableAlias}.department_id = ${hodDeptIdQuery}
                        OR ${studentTableAlias}.faculty_id = ?
                    ) AND ${sourceTableAlias}.status != "DRAFT"`);
                    params.push(user.id, user.id);
                } else {
                    const modExpr = `${sourceTableAlias}.${modIdField}`;
                    filters.push(`(
                        ${studentTableAlias}.department_id = ${hodDeptIdQuery}
                        OR ${studentTableAlias}.faculty_id = ?
                        OR ${modExpr} = ?
                    ) AND ${sourceTableAlias}.status != "DRAFT"`);
                    params.push(user.id, user.id, user.id);
                }
            } else if (effectiveRole === 'ADMIN' || effectiveRole === 'PRINCIPAL' || effectiveRole === 'ACADEMIC_OFFICE') {
                // They can see all non-drafts
                filters.push(`${sourceTableAlias}.status != "DRAFT"`);
            }

            if (filterStudentId) {
                filters.push(`${sourceTableAlias}.student_id = ?`);
                params.push(filterStudentId);
            }

            return { clause: filters.length > 0 ? ' WHERE ' + filters.join(' AND ') : '', params };
        };

        const buildQuery = (table, idPrefix, sourceName, options = {}) => {
            console.log(`Building query for ${table} (${sourceName}) with options:`, JSON.stringify(options));
            const {
                dateField = 'date',
                topicField = 'topic',
                modIdField = 'moderator_id',
                remarksField = 'faculty_remarks',
                hasSectionId = true,
                hasSubjectId = true,
                hasDeptId = true,
                hasRemarks = true,
                hasApprovalDate = true,
                hasCreatedAt = false,
                hasSubmissionDate = false,
                logTypeExpr = "'LOG'",
                endDateField = null,
                hasTime = false
            } = options;

            const modExpr = (modIdField === 'NULL' || !modIdField) ? 'NULL' : `l.${modIdField}`;
            const sectionIdExpr = hasSectionId ? 'l.section_id' : 'NULL';
            const sectionNameExpr = ['FORMATIVE', 'TERMINAL'].includes(sourceName) ? "'Formative Assessments'" : (hasSectionId ? 'ls.name' : 'NULL');
            const remarksExpr = hasRemarks ? `l.${remarksField}` : 'NULL';
            const approvalDateExpr = (hasRemarks && hasApprovalDate) ? 'l.approval_date' : 'NULL';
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
                       CAST(${hasTime ? `CONCAT(l.${dateField}, ' ', IFNULL(l.time, '00:00'))` : `l.${dateField}`} AS CHAR) COLLATE utf8mb4_unicode_ci as date, 
                       CAST(${endDateField ? `l.${endDateField}` : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as end_date,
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
                       CAST(${options && options.descriptionField ? `l.${options.descriptionField}` : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as case_description,
                       CAST(${sourceName === 'HEALTHCAMP' ? 'l.duration' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as duration,
                       CAST(${sourceName === 'HEALTHCAMP' ? 'l.location' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as location,
                       ${approvalDateExpr} as approval_date, 
                       ${submissionDateExpr} as submission_date,
                       CAST(${modExpr} AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_id,
                       CAST(mod_u.name AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_name,
                       /* Extra fields for Academic/Clinical specificity */
                       CAST(${sourceName === 'WORKSHOP' ? 'l.workshop_type' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as workshop_type,
                       CAST(${['WORKSHOP', 'BCBR', 'TERMINAL', 'ACHIEVEMENT'].includes(sourceName) ? (sourceName === 'TERMINAL' ? 'l.file_path' : (sourceName === 'ACHIEVEMENT' ? 'l.evidence' : 'l.certificate_path')) : (['LOG', 'DRP'].includes(sourceName) ? 'l.evidence_url' : 'NULL')} AS CHAR) COLLATE utf8mb4_unicode_ci as certificate_path,
                       CAST(${sourceName === 'GUEST' ? 'l.guest_name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_name,
                       CAST(${sourceName === 'GUEST' ? 'l.guest_details' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as guest_details,
                       CAST(${sourceName === 'TEACHING' ? 'l.attended_by' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as attended_by,
                       CAST(${['SEMINAR', 'JOURNAL', 'CASE'].includes(sourceName) ? 'l.presented_attended' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as presented_attended,
                       CAST(${sourceName === 'CASE' ? 'l.patient_id' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as patient_id,
                       CAST(${sourceName === 'INTERDEPT' ? 'l.meeting_type' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as meeting_type,
                       CAST(${sourceName === 'ROTATION' ? 'l.rotation_department' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as rotation_department,
                       CAST(${sourceName === 'DRP' ? 'l.hospital_name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as hospital_name,
                       CAST(${sourceName === 'CLINICAL' ? 'l.patient_name' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as patient_name,
                       CAST(${sourceName === 'CLINICAL' ? 'l.patient_age_gender' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as patient_age_gender,
                       CAST(${sourceName === 'CLINICAL' ? 'l.procedure_investigation' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as procedure_investigation,
                       CAST(${sourceName === 'CLINICAL' ? 'l.role' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as role,
                       CAST(${sourceName === 'ACHIEVEMENT' ? 'l.type' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as achievement_type,
                       CAST(${sourceName === 'FORMATIVE' ? 'l.category' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as category,
                       CAST(${sourceName === 'FORMATIVE' ? 'l.score' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as score,
                       CAST(${sourceName === 'TERMINAL' ? 'l.exam_number' : 'NULL'} AS CHAR) COLLATE utf8mb4_unicode_ci as exam_number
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
            return { query, params };
        };

        const thesisRes = whereClauseForSource('te', 'stu', 'NULL');
        const thesisQuery = `
            SELECT CAST(CONCAT('TH_', te.id) AS CHAR) COLLATE utf8mb4_unicode_ci as id,
                   CAST('THESIS' AS CHAR) COLLATE utf8mb4_unicode_ci as entry_source,
                   CAST('THESIS' AS CHAR) COLLATE utf8mb4_unicode_ci as log_type,
                   tt.student_id,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as activity_id,
                   NULL as section_id,
                   CAST(usr.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_name,
                   stu.department_id,
                   CAST(te.start_date AS CHAR) COLLATE utf8mb4_unicode_ci as date,
                   CAST(te.end_date AS CHAR) COLLATE utf8mb4_unicode_ci as end_date,
                   CAST(te.status AS CHAR) COLLATE utf8mb4_unicode_ci as status,
                   CAST('Thesis Discussion' AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name,
                   CAST(tt.main_topic AS CHAR) COLLATE utf8mb4_unicode_ci as topic, 
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as subject_name,
                   CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as department_name,
                   CAST('Research' AS CHAR) COLLATE utf8mb4_unicode_ci as section_name,
                   CAST('Thesis' AS CHAR) COLLATE utf8mb4_unicode_ci as activity_name_ref,
                   CAST(usr.email AS CHAR) COLLATE utf8mb4_unicode_ci as student_email,
                   CAST(stu.batch AS CHAR) COLLATE utf8mb4_unicode_ci as student_batch,
                   CAST(dept.name AS CHAR) COLLATE utf8mb4_unicode_ci as student_department,
                   CAST(te.faculty_remarks AS CHAR) COLLATE utf8mb4_unicode_ci as faculty_remarks,
                   CAST(te.detail_of_discussion AS CHAR) COLLATE utf8mb4_unicode_ci as case_description,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as duration,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as location,
                   NULL as approval_date,
                   te.created_at as submission_date,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_id,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as moderator_name,
                   /* Extra fields to match column count for UNION ALL */
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as workshop_type,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as certificate_path,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as guest_name,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as guest_details,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as attended_by,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as presented_attended,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as patient_id,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as meeting_type,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as rotation_department,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as hospital_name,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as patient_name,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as patient_age_gender,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as procedure_investigation,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as role,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as achievement_type,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as category,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as score,
                   CAST(NULL AS CHAR) COLLATE utf8mb4_unicode_ci as exam_number
            FROM thesis_entries te
            JOIN thesis_topics tt ON te.thesis_topic_id = tt.id
            JOIN users usr ON tt.student_id = usr.id
            JOIN students stu ON tt.student_id = stu.user_id
            JOIN departments dept ON stu.department_id = dept.id
            ${thesisRes.clause.replace(/te\.student_id/g, 'tt.student_id')}
        `;

        const queries = [
            buildQuery('logs', '', 'LOG', { hasSectionId: true, hasSubjectId: true, hasDeptId: true, modIdField: 'NULL', hasCreatedAt: false, hasSubmissionDate: true, descriptionField: 'case_description' }),
            ...(effectiveRole === 'STUDENT' ? [buildQuery('lecture_attend_logs', 'L_', 'LECTURE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true })] : []),
            buildQuery('guest_lecture_logs', 'GL_', 'GUEST', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true }),
            buildQuery('group_discussion_logs', 'GD_', 'GD', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true, hasTime: true }),
            buildQuery('cme_logs', 'CME_', 'CME', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true }),
            buildQuery('bcbr_logs', 'BCBR_', 'BCBR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true }),
            buildQuery('workshop_logs', 'W_', 'WORKSHOP', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true }),
            buildQuery('seminar_logs', 'SEM_', 'SEMINAR', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true, hasTime: true }),
            buildQuery('journal_club_logs', 'JC_', 'JOURNAL', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true, hasTime: true }),
            buildQuery('case_presentation_logs', 'CP_', 'CASE', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'diagnosis', hasCreatedAt: true, hasTime: true }),
            buildQuery('teaching_activity_logs', 'TA_', 'TEACHING', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', hasCreatedAt: true, hasTime: true }),
            buildQuery('clinical_activity_logs', 'CA_', 'CLINICAL', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'patient_name', hasRemarks: true, hasCreatedAt: true, descriptionField: 'remarks' }),
            buildQuery('lab_activity_logs', 'LAB_', 'LAB', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasRemarks: true, hasCreatedAt: true }),
            buildQuery('field_work_logs', 'FW_', 'FIELDWORK', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasRemarks: true, hasCreatedAt: true, descriptionField: 'case_description' }),
            buildQuery('health_camp_logs', 'HC_', 'HEALTHCAMP', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'title', hasRemarks: true, hasCreatedAt: true, descriptionField: 'description' }),
            buildQuery('rotation_posting_logs', 'ROT_', 'ROTATION', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', topicField: 'rotation_department', dateField: 'start_date', endDateField: 'end_date', hasRemarks: true, hasCreatedAt: true }),
            buildQuery('drp_logs', 'DRP_', 'DRP', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'hospital_name', dateField: 'start_date', endDateField: 'end_date', hasRemarks: true, hasCreatedAt: true }),
            buildQuery('departmental_meeting_logs', 'DM_', 'INTERDEPT', { hasSectionId: false, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true, hasTime: true }),
            buildQuery('curricular_achievements', 'CUR_', 'ACHIEVEMENT', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'topic', hasRemarks: true, remarksField: 'faculty_remark', hasApprovalDate: false, hasCreatedAt: true, descriptionField: 'forum' }),
            buildQuery('extracurricular_achievements', 'EXT_', 'ACHIEVEMENT', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'topic', hasRemarks: true, remarksField: 'faculty_remark', hasApprovalDate: false, hasCreatedAt: true }),
            buildQuery('formative_assessment_logs', 'FA_', 'FORMATIVE', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasRemarks: true, hasCreatedAt: true, hasSubmissionDate: true }),
            buildQuery('terminal_exam_logs', 'TE_', 'TERMINAL', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'NULL', topicField: 'exam_number', hasRemarks: true, hasCreatedAt: true }),
            buildQuery('aetcom_logs', 'AE_', 'AETCOM', { hasSectionId: true, hasSubjectId: false, hasDeptId: false, modIdField: 'moderator_id', hasCreatedAt: true, hasTime: true })
        ];

        const finalQuery = `
            ${queries.map(q => `(${q.query})`).join(' UNION ALL ')}
            UNION ALL 
            (${thesisQuery})
            ORDER BY date DESC
        `;

        const finalParams = [
            ...queries.flatMap(q => q.params),
            ...thesisRes.params
        ];

        const [logs] = await db.query(finalQuery, finalParams);

        return res.json(logs.map(log => ({
            ...log,
            studentId: String(log.student_id),
            studentName: log.student_name,
            studentEmail: log.student_email,
            studentBatch: log.student_batch,
            studentDepartment: log.student_department,
            department: log.department_name,
            departmentId: log.department_id,
            subjectId: log.subject_id,
            subjectName: log.subject_name,
            competencyId: log.competency_id,
            sectionName: log.section_name,
            activityName: log.activity_name,
            facultyRemarks: log.faculty_remarks,
            submissionDate: log.submission_date,
            approvalDate: log.approval_date,
            moderatorId: log.moderator_id,
            moderatorName: log.moderator_name,
            title: log.topic,
            meetingType: log.meeting_type,
            guestName: log.guest_name,
            guestDetails: log.guest_details,
            attendedBy: log.attended_by,
            presentedAttended: log.presented_attended,
            patientId: log.patient_id,
            workshopType: log.workshop_type,
            certificatePath: log.certificate_path,
            rotationDepartment: log.rotation_department,
            hospitalName: log.hospital_name,
            patientName: log.patient_name,
            patientAgeGender: log.patient_age_gender,
            procedureInvestigation: log.procedure_investigation,
            role: log.role,
            caseDescription: log.case_description,
            endDate: log.end_date,
            examNumber: log.exam_number
        })));
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ message: 'Server error', error: error.message, stack: error.stack });
    }
};

const getTableNameById = (logId) => {
    if (logId.startsWith('L_')) return 'lecture_attend_logs';
    if (logId.startsWith('GL_')) return 'guest_lecture_logs';
    if (logId.startsWith('TA_')) return 'teaching_activity_logs';
    if (logId.startsWith('GD_')) return 'group_discussion_logs';
    if (logId.startsWith('CME_')) return 'cme_logs';
    if (logId.startsWith('SEM_')) return 'seminar_logs';
    if (logId.startsWith('JC_')) return 'journal_club_logs';
    if (logId.startsWith('CP_')) return 'case_presentation_logs';
    if (logId.startsWith('BCBR_')) return 'bcbr_logs';
    if (logId.startsWith('W_')) return 'workshop_logs';
    if (logId.startsWith('DM_')) return 'departmental_meeting_logs';
    if (logId.startsWith('CA_')) return 'clinical_activity_logs';
    if (logId.startsWith('LAB_')) return 'lab_activity_logs';
    if (logId.startsWith('FW_')) return 'field_work_logs';
    if (logId.startsWith('HC_')) return 'health_camp_logs';
    if (logId.startsWith('ROT_')) return 'rotation_posting_logs';
    if (logId.startsWith('DRP_')) return 'drp_logs';
    if (logId.startsWith('CUR_')) return 'curricular_achievements';
    if (logId.startsWith('EXT_')) return 'extracurricular_achievements';
    if (logId.startsWith('CA_')) return 'clinical_activity_logs';
    if (logId.startsWith('LAB_')) return 'lab_activity_logs';
    if (logId.startsWith('FW_')) return 'field_work_logs';
    if (logId.startsWith('HC_')) return 'health_camp_logs';
    if (logId.startsWith('TH_')) return 'thesis_entries';
    if (logId.startsWith('TT_')) return 'thesis_topics';
    if (logId.startsWith('FA_')) return 'formative_assessment_logs';
    if (logId.startsWith('TE_')) return 'terminal_exam_logs';
    if (logId.startsWith('AE_')) return 'aetcom_logs';
    return 'logs';
};

const getActualId = (logId) => {
    if (logId.startsWith('TH_')) return logId.replace('TH_', '');
    if (logId.startsWith('TT_')) return logId.replace('TT_', '');
    if (logId.includes('_')) return logId.split('_')[1];
    return logId;
};

exports.updateLogStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remarks } = req.body;
        const user = req.user;

        const table = getTableNameById(id);
        const actualId = getActualId(id);

        const isAchievement = table.includes('achievements');
        const remarksField = isAchievement ? 'faculty_remark' : 'faculty_remarks';
        const hasApprovalDate = !isAchievement;

        let updateQuery = `UPDATE ${table} SET status = ?`;
        let params = [status];

        if (remarks) {
            updateQuery += `, ${remarksField} = ?`;
            params.push(remarks);
        }

        if (status === 'APPROVED' && hasApprovalDate) {
            updateQuery += `, approval_date = NOW()`;
        }

        updateQuery += ` WHERE id = ?`;
        params.push(actualId);

        await db.query(updateQuery, params);

        if (status === 'APPROVED' || status === 'REJECTED') {
            await notificationController.notifyLogStatusUpdate(id, status, remarks);
        }

        res.json({ message: 'Log status updated successfully' });
    } catch (error) {
        console.error('Error updating log status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.bulkUpdateLogStatus = async (req, res) => {
    try {
        const { ids, status, remarks } = req.body;
        const user = req.user;

        for (const id of ids) {
            const table = getTableNameById(id);
            const actualId = getActualId(id);

            const isAchievement = table.includes('achievements');
            const remarksField = isAchievement ? 'faculty_remark' : 'faculty_remarks';
            const hasApprovalDate = !isAchievement;

            let updateQuery = `UPDATE ${table} SET status = ?`;
            let params = [status];

            if (remarks) {
                updateQuery += `, ${remarksField} = ?`;
                params.push(remarks);
            }

            if (status === 'APPROVED' && hasApprovalDate) {
                updateQuery += `, approval_date = NOW()`;
            }

            updateQuery += ` WHERE id = ?`;
            params.push(actualId);

            await db.query(updateQuery, params);

            if (status === 'APPROVED' || status === 'REJECTED') {
                await notificationController.notifyLogStatusUpdate(id, status, remarks);
            }
        }

        res.json({ message: 'Logs status updated successfully' });
    } catch (error) {
        console.error('Error bulk updating log status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
