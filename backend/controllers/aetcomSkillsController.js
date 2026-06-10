const db = require('../db');

/**
 * Save or Update grades for a specific log entry (AETCOM Appraisal)
 */
exports.saveGrades = async (req, res) => {
    const { logId, skills, term } = req.body; // skills: [{skill_name, student, doctor, team, person, dept, college, state, national, community}], term: string

    if (!logId || !Array.isArray(skills)) {
        return res.status(400).json({ message: 'Invalid data provided' });
    }

    try {
        // 1. Clear existing grades for this log
        await db.execute('DELETE FROM aetcom_skills_logs WHERE log_id = ?', [logId]);

        // 2. Insert new grades
        for (const skill of skills) {
            await db.execute(
                `INSERT INTO aetcom_skills_logs 
                (log_id, term, skill_name, grade_student, grade_doctor, grade_team, grade_person, grade_dept, grade_college, grade_state, grade_national, grade_community) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    logId,
                    term || null,
                    skill.skill_name,
                    skill.student || null,
                    skill.doctor || null,
                    skill.team || null,
                    skill.person || null,
                    skill.dept || null,
                    skill.college || null,
                    skill.state || null,
                    skill.national || null,
                    skill.community || null
                ]
            );
        }

        res.json({ message: 'Grades saved successfully' });
    } catch (error) {
        console.error('[AetcomSkills] Error saving grades:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * Fetch grades for a specific log entry
 */
exports.getGrades = async (req, res) => {
    const { logId } = req.params;

    try {
        const [rows] = await db.query(
            'SELECT * FROM aetcom_skills_logs WHERE log_id = ? ORDER BY id ASC',
            [logId]
        );
        res.json(rows);
    } catch (error) {
        console.error('[AetcomSkills] Error fetching grades:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/**
 * Fetch all AETCOM grades for a specific student
 */
exports.getStudentGrades = async (req, res) => {
    const { studentId } = req.params;
    try {
        const [rows] = await db.query(
            `SELECT asl.* FROM aetcom_skills_logs asl
             JOIN logs l ON asl.log_id = l.id
             WHERE l.student_id = ?`,
            [studentId]
        );
        res.json(rows);
    } catch (error) {
        console.error('[AetcomSkills] Error fetching student-wide grades:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
