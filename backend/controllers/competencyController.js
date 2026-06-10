const db = require('../db');

exports.getCompetencies = async (req, res) => {
    try {
        const { departmentId } = req.query;
        let query = 'SELECT c.*, d.name as department_name FROM competencies c JOIN departments d ON c.department_id = d.id';
        let params = [];

        if (departmentId) {
            query += ' WHERE c.department_id = ?';
            params.push(departmentId);
        }

        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createCompetency = async (req, res) => {
    const { departmentId, competencyName } = req.body;
    const { role } = req.user;
    if (!['HOD', 'ADMIN', 'PRINCIPAL'].includes(role)) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        const [result] = await db.query(
            'INSERT INTO competencies (department_id, competency_name) VALUES (?, ?)',
            [departmentId, competencyName]
        );
        res.status(201).json({ message: 'Competency created', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateCompetency = async (req, res) => {
    const { id } = req.params;
    const { competencyName } = req.body;
    const { role } = req.user;
    if (!['HOD', 'ADMIN', 'PRINCIPAL'].includes(role)) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        await db.query(
            'UPDATE competencies SET competency_name = ? WHERE id = ?',
            [competencyName, id]
        );
        res.json({ message: 'Competency updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteCompetency = async (req, res) => {
    const { id } = req.params;
    const { role } = req.user;
    if (!['HOD', 'ADMIN', 'PRINCIPAL'].includes(role)) {
        return res.status(403).json({ message: 'Access denied' });
    }
    try {
        await db.query('DELETE FROM competencies WHERE id = ?', [id]);
        res.json({ message: 'Competency deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
