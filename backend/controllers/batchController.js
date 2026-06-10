const pool = require('../db');

exports.listBatches = async (req, res) => {
    try {
        const { search, page, limit } = req.query;
        let whereClauses = [];
        let params = [];

        if (search) {
            whereClauses.push('name LIKE ?');
            params.push(`%${search}%`);
        }

        const whereSql = whereClauses.length > 0 ? ' WHERE ' + whereClauses.join(' AND ') : '';

        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10) || 10;

        if (!isNaN(pageNum) && pageNum > 0) {
            const [countResult] = await pool.query('SELECT COUNT(*) as total FROM batches' + whereSql, params);
            const total = countResult[0].total;

            const offset = (pageNum - 1) * limitNum;
            const querySql = 'SELECT * FROM batches' + whereSql + ' ORDER BY name DESC LIMIT ? OFFSET ?';
            const [rows] = await pool.query(querySql, [...params, limitNum, offset]);

            res.json({ data: rows, total });
        } else {
            const querySql = 'SELECT * FROM batches' + whereSql + ' ORDER BY name DESC';
            const [rows] = await pool.query(querySql, params);
            res.json(rows);
        }
    } catch (error) {
        console.error('Error fetching batches:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.createBatch = async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Batch name is required' });
    }

    try {
        const [result] = await pool.query('INSERT INTO batches (name) VALUES (?)', [name]);
        res.status(201).json({ id: result.insertId, name, status: 'ACTIVE' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Batch name already exists' });
        }
        console.error('Error creating batch:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.updateBatch = async (req, res) => {
    const { id } = req.params;
    const { name, status } = req.body;

    try {
        let query = 'UPDATE batches SET ';
        const params = [];
        const updates = [];

        if (name) {
            updates.push('name = ?');
            params.push(name);
        }
        if (status) {
            updates.push('status = ?');
            params.push(status);
        }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        query += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        await pool.query(query, params);
        res.json({ message: 'Batch updated successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Batch name already exists' });
        }
        console.error('Error updating batch:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.deleteBatch = async (req, res) => {
    const { id } = req.params;

    try {
        // Check if batch is in use
        const [students] = await pool.query('SELECT id FROM students WHERE batch = ?', [id]);
        if (students.length > 0) {
            return res.status(400).json({ message: 'Cannot delete batch because it is currently assigned to students' });
        }

        await pool.query('DELETE FROM batches WHERE id = ?', [id]);
        res.json({ message: 'Batch deleted successfully' });
    } catch (error) {
        console.error('Error deleting batch:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
