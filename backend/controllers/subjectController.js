const db = require('../db');

exports.getDepartmentSubjects = async (req, res) => {
    const { departmentId } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT * FROM subjects WHERE department_id = ? ORDER BY name ASC',
            [departmentId]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching subjects:', error);
        res.status(500).json({ message: 'Server error fetching subjects' });
    }
};

exports.addSubject = async (req, res) => {
    const { department_id, name, code } = req.body;

    if (!department_id || !name) {
        return res.status(400).json({ message: 'Department ID and name are required' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO subjects (department_id, name, code) VALUES (?, ?, ?)',
            [department_id, name, code]
        );
        res.status(201).json({ 
            message: 'Subject added successfully',
            subjectId: result.insertId 
        });
    } catch (error) {
        console.error('Error adding subject:', error);
        res.status(500).json({ message: 'Server error adding subject' });
    }
};

exports.updateSubject = async (req, res) => {
    const { id } = req.params;
    const { name, code } = req.body;

    try {
        await db.query(
            'UPDATE subjects SET name = ?, code = ? WHERE id = ?',
            [name, code, id]
        );
        res.json({ message: 'Subject updated successfully' });
    } catch (error) {
        console.error('Error updating subject:', error);
        res.status(500).json({ message: 'Server error updating subject' });
    }
};

exports.deleteSubject = async (req, res) => {
    const { id } = req.params;

    try {
        await db.query('DELETE FROM subjects WHERE id = ?', [id]);
        res.json({ message: 'Subject deleted successfully' });
    } catch (error) {
        console.error('Error deleting subject:', error);
        res.status(500).json({ message: 'Server error deleting subject' });
    }
};
