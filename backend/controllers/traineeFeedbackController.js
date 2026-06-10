const db = require('../db');

exports.getFeedback = async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM trainee_feedback WHERE user_id = ?',
            [req.user.id]
        );
        res.json(rows[0] || null);
    } catch (error) {
        console.error('Error fetching feedback:', error);
        res.status(500).json({ message: 'Error fetching feedback' });
    }
};

exports.updateFeedback = async (req, res) => {
    const {
        years_using,
        useful_score,
        user_friendly_score,
        problem_1,
        problem_2,
        problem_3,
        comments
    } = req.body;

    try {
        const [existing] = await db.execute(
            'SELECT id FROM trainee_feedback WHERE user_id = ?',
            [req.user.id]
        );

        if (existing.length > 0) {
            await db.execute(
                `UPDATE trainee_feedback SET 
                 years_using = ?, useful_score = ?, user_friendly_score = ?, 
                 problem_1 = ?, problem_2 = ?, problem_3 = ?, comments = ? 
                 WHERE user_id = ?`,
                [years_using, useful_score, user_friendly_score, problem_1, problem_2, problem_3, comments, req.user.id]
            );
        } else {
            await db.execute(
                `INSERT INTO trainee_feedback 
                 (user_id, years_using, useful_score, user_friendly_score, problem_1, problem_2, problem_3, comments) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [req.user.id, years_using, useful_score, user_friendly_score, problem_1, problem_2, problem_3, comments]
            );
        }
        res.json({ message: 'Feedback updated successfully' });
    } catch (error) {
        console.error('Error updating feedback:', error);
        res.status(500).json({ message: 'Error updating feedback' });
    }
};
