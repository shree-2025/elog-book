const db = require('../db');

/**
 * Ensures a student profile exists in the students table for a given user.
 * This handles both initial creation and potential updates to profile fields.
 * 
 * @param {number} userId - The unique ID of the user.
 * @param {number} organizationId - The organization the student belongs to.
 * @param {Object} details - Additional student details (enrollmentNumber, batch, academicYear, admissionYear, facultyId, coGuideId).
 */
async function syncStudentProfile(userId, organizationId, details = {}) {
    let {
        batch = null,
        facultyId = null,
        coGuideId = null,
        coGuideId2 = null,
        coGuideId3 = null,
        departmentId = null,
        student_id = null
    } = details;

    // Sanitize: convert empty strings to null to avoid DB integer errors
    if (facultyId === '') facultyId = null;
    if (coGuideId === '') coGuideId = null;
    if (coGuideId2 === '') coGuideId2 = null;
    if (coGuideId3 === '') coGuideId3 = null;
    if (departmentId === '') departmentId = null;

    try {
        let finalDepartmentId = departmentId;
        let finalBatchId = null;
        if (batch) {
            // First, check if it's a valid batch ID
            if (!isNaN(Number(batch))) {
                const [idExists] = await db.query('SELECT id FROM batches WHERE id = ? LIMIT 1', [Number(batch)]);
                if (idExists.length) {
                    finalBatchId = Number(batch);
                }
            }

            // If not found as ID, try to lookup by name
            if (!finalBatchId) {
                try {
                    const [batchRows] = await db.query('SELECT id FROM batches WHERE name = ? LIMIT 1', [batch]);
                    if (batchRows.length) {
                        finalBatchId = batchRows[0].id;
                    }
                } catch (batchErr) {
                    console.error('[userUtils] Failed to lookup batch ID by name:', batchErr.message);
                }
            }
        }

        await db.query(
            `INSERT INTO \`students\` (\`organization_id\`, \`user_id\`, \`department_id\`, \`faculty_id\`, \`co_guide_id\`, \`co_guide_id_2\`, \`co_guide_id_3\`, \`batch\`, \`student_id\`, \`created_at\`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
             ON DUPLICATE KEY UPDATE
                \`organization_id\` = VALUES(\`organization_id\`),
                \`department_id\` = COALESCE(VALUES(\`department_id\`), \`department_id\`),
                \`faculty_id\` = COALESCE(VALUES(\`faculty_id\`), \`faculty_id\`),
                \`co_guide_id\` = COALESCE(VALUES(\`co_guide_id\`), \`co_guide_id\`),
                \`co_guide_id_2\` = COALESCE(VALUES(\`co_guide_id_2\`), \`co_guide_id_2\`),
                \`co_guide_id_3\` = COALESCE(VALUES(\`co_guide_id_3\`), \`co_guide_id_3\`),
                \`batch\` = COALESCE(VALUES(\`batch\`), \`batch\`),
                \`student_id\` = COALESCE(VALUES(\`student_id\`), \`student_id\`),
                \`updated_at\` = NOW()`,
            [
                organizationId,
                userId,
                finalDepartmentId,
                (facultyId && !isNaN(Number(facultyId))) ? Number(facultyId) : null,
                (coGuideId && !isNaN(Number(coGuideId))) ? Number(coGuideId) : null,
                (coGuideId2 && !isNaN(Number(coGuideId2))) ? Number(coGuideId2) : null,
                (coGuideId3 && !isNaN(Number(coGuideId3))) ? Number(coGuideId3) : null,
                finalBatchId,
                student_id
            ]
        );
    } catch (error) {
        console.error(`[userUtils] Failed to sync student profile for userId ${userId}:`, error.message);
        throw error;
    }
}

module.exports = {
    syncStudentProfile
};
