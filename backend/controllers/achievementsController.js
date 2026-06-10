const db = require('../db');

(async () => {
    try {
        // Curricular Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS curricular_achievements (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                student_id  INT          NOT NULL,
                activity_id INT          NOT NULL,
                section_id  INT          NOT NULL,
                date        DATE         NOT NULL,
                forum       VARCHAR(255) NOT NULL,
                topic       VARCHAR(500) NOT NULL,
                type        VARCHAR(100) NOT NULL,
                evidence    VARCHAR(255),
                faculty_remark TEXT,
                status      VARCHAR(50)  NOT NULL DEFAULT 'PENDING_FACULTY',
                created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Extracurricular Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS extracurricular_achievements (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                student_id  INT          NOT NULL,
                activity_id INT          NOT NULL,
                section_id  INT          NOT NULL,
                date        DATE         NOT NULL,
                topic       VARCHAR(500) NOT NULL,
                type        VARCHAR(100) NOT NULL,
                evidence    VARCHAR(255),
                faculty_remark TEXT,
                status      VARCHAR(50)  NOT NULL DEFAULT 'PENDING_FACULTY',
                created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('[AchievementsController] Tables ready');
        
        // Migration/Column Checks
        const [cols] = await db.query("SHOW COLUMNS FROM curricular_achievements LIKE 'evidence'");
        if (cols.length === 0) await db.query("ALTER TABLE curricular_achievements ADD COLUMN evidence VARCHAR(255) AFTER type");

        const [remarkCols] = await db.query("SHOW COLUMNS FROM curricular_achievements LIKE 'faculty_remark'");
        if (remarkCols.length === 0) await db.query("ALTER TABLE curricular_achievements ADD COLUMN faculty_remark TEXT AFTER evidence");

    } catch (err) {
        console.error('[AchievementsController] Table setup error:', err.message);
    }
})();

// Helper to determine table
const getTableInfo = (title = '') => {
    const t = title.toLowerCase();
    const isExt = t.includes('extracurricular') || t.includes('extacurricular') || t.includes('extracuricular') || t.includes('extacuricular') || t.includes('extra-curricular');
    return {
        tableName: isExt ? 'extracurricular_achievements' : 'curricular_achievements',
        isExt
    };
};

// ──────────────────────────────────────────────────────────────────
// CREATE
// ──────────────────────────────────────────────────────────────────
exports.createAchievement = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { date, forum, topic, type, activityId, sectionId, title } = req.body;
        const evidence = req.file ? req.file.filename : null;
        const { tableName, isExt } = getTableInfo(title);

        if (isExt) {
            if (!date || !topic || !type || !activityId || !sectionId) {
                return res.status(400).json({ message: 'Missing required fields for extracurricular' });
            }
            const [result] = await db.query(
                `INSERT INTO extracurricular_achievements
                    (student_id, activity_id, section_id, date, topic, type, evidence)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [studentId, activityId, sectionId, date, topic, type, evidence]
            );
            return res.status(201).json({ message: 'Extracurricular created', logId: `EXT_${result.insertId}` });
        } else {
            if (!date || !forum || !topic || !type || !activityId || !sectionId) {
                return res.status(400).json({ message: 'Missing required fields for curricular' });
            }
            const [result] = await db.query(
                `INSERT INTO curricular_achievements
                    (student_id, activity_id, section_id, date, forum, topic, type, evidence)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [studentId, activityId, sectionId, date, forum, topic, type, evidence]
            );
            return res.status(201).json({ message: 'Curricular created', logId: `CUR_${result.insertId}` });
        }
    } catch (error) {
        console.error('[AchievementsController CreateError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────────────────────────────
// READ
// ──────────────────────────────────────────────────────────────────
exports.getAchievements = async (req, res) => {
    try {
        const studentId = req.user.id;
        
        // Fetch from both tables
        const [curricular] = await db.query(
            `SELECT *, 'CUR' as source FROM curricular_achievements WHERE student_id = ?`, [studentId]
        );
        const [extra] = await db.query(
            `SELECT *, 'EXT' as source FROM extracurricular_achievements WHERE student_id = ?`, [studentId]
        );

        // Map them to a common format for the frontend if needed, 
        // but here we just return them and let frontend filter by activityId
        res.json([...curricular, ...extra]);
    } catch (error) {
        console.error('[AchievementsController GetError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────────────────────────────
// UPDATE
// ──────────────────────────────────────────────────────────────────
exports.updateAchievement = async (req, res) => {
    try {
        const { id } = req.params; // Expects CUR_123 or EXT_123
        const { date, forum, topic, type } = req.body;
        const evidence = req.file ? req.file.filename : null;
        
        if (id.startsWith('EXT_')) {
            const dbId = id.replace('EXT_', '');
            if (evidence) {
                await db.query(
                    `UPDATE extracurricular_achievements SET date=?, topic=?, type=?, evidence=?, status='PENDING_FACULTY' WHERE id=?`,
                    [date, topic, type, evidence, dbId]
                );
            } else {
                await db.query(
                    `UPDATE extracurricular_achievements SET date=?, topic=?, type=?, status='PENDING_FACULTY' WHERE id=?`,
                    [date, topic, type, dbId]
                );
            }
        } else {
            const dbId = id.replace('CUR_', '') || id;
            if (evidence) {
                await db.query(
                    `UPDATE curricular_achievements SET date=?, forum=?, topic=?, type=?, evidence=?, status='PENDING_FACULTY' WHERE id=?`,
                    [date, forum, topic, type, evidence, dbId]
                );
            } else {
                await db.query(
                    `UPDATE curricular_achievements SET date=?, forum=?, topic=?, type=?, status='PENDING_FACULTY' WHERE id=?`,
                    [date, forum, topic, type, dbId]
                );
            }
        }
        res.json({ message: 'Updated successfully' });
    } catch (error) {
        console.error('[AchievementsController UpdateError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────────────────────────────
// DELETE
// ──────────────────────────────────────────────────────────────────
exports.deleteAchievement = async (req, res) => {
    try {
        const { id } = req.params;
        if (id.startsWith('EXT_')) {
            await db.query('DELETE FROM extracurricular_achievements WHERE id = ?', [id.replace('EXT_', '')]);
        } else {
            await db.query('DELETE FROM curricular_achievements WHERE id = ?', [id.replace('CUR_', '')]);
        }
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error('[AchievementsController DeleteError]:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
