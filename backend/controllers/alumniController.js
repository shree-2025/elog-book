const db = require('../db');

exports.getAlumni = async (req, res) => {
    try {
        const { search, batch, page, limit } = req.query;
        let whereClauses = ['organization_id = ?'];
        let params = [req.user.organization_id || 1];

        if (batch) {
            whereClauses.push('batch_year = ?');
            params.push(batch);
        }

        if (search) {
            whereClauses.push('(name LIKE ? OR email LIKE ? OR current_position LIKE ?)');
            const searchVal = `%${search}%`;
            params.push(searchVal, searchVal, searchVal);
        }

        const whereSql = ' WHERE ' + whereClauses.join(' AND ');

        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10) || 10;

        if (!isNaN(pageNum) && pageNum > 0) {
            const [countResult] = await db.query('SELECT COUNT(*) as total FROM alumni' + whereSql, params);
            const total = countResult[0].total;

            const offset = (pageNum - 1) * limitNum;
            const querySql = 'SELECT * FROM alumni' + whereSql + ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
            const [rows] = await db.query(querySql, [...params, limitNum, offset]);

            res.json({ data: rows, total });
        } else {
            const querySql = 'SELECT * FROM alumni' + whereSql + ' ORDER BY created_at DESC';
            const [rows] = await db.query(querySql, params);
            res.json(rows);
        }
    } catch (error) {
        console.error('getAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.createAlumni = async (req, res) => {
    try {
        const { name, email, batch_year, current_position, achievements, linkedin_url } = req.body;
        const organization_id = req.user.organization_id || 1;

        if (!name || !batch_year) {
            return res.status(400).json({ message: 'Name and batch year are required' });
        }

        const [result] = await db.query(
            'INSERT INTO alumni (organization_id, name, email, batch_year, current_position, achievements, linkedin_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [organization_id, name, email, batch_year, current_position, achievements, linkedin_url]
        );

        res.status(201).json({ message: 'Alumni created successfully', id: result.insertId });
    } catch (error) {
        console.error('createAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.bulkCreateAlumni = async (req, res) => {
    try {
        const { alumniData } = req.body;
        const organization_id = req.user.organization_id || 1;

        if (!Array.isArray(alumniData) || alumniData.length === 0) {
            return res.status(400).json({ message: 'Invalid alumni data' });
        }

        const values = alumniData.map(a => [
            organization_id,
            a.name,
            a.email,
            a.batch_year,
            a.current_position,
            a.achievements,
            a.linkedin_url
        ]);

        await db.query(
            'INSERT INTO alumni (organization_id, name, email, batch_year, current_position, achievements, linkedin_url) VALUES ?',
            [values]
        );

        res.status(201).json({ message: `Successfully imported ${alumniData.length} alumni` });
    } catch (error) {
        console.error('bulkCreateAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.bulkUploadAlumni = async (req, res) => {
    try {
        const csv = require('csv-parser');
        const fs = require('fs');
        const results = [];
        const errors = [];
        let successCount = 0;
        let errorCount = 0;
        const organization_id = req.user.organization_id || 1;

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        console.log('Processing file:', req.file.path);

        // Parse CSV file
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (data) => {
                console.log('CSV row:', data);
                results.push(data);
            })
            .on('end', async () => {
                console.log('CSV parsing complete. Total rows:', results.length);
                
                try {
                    // Process each row
                    for (let i = 0; i < results.length; i++) {
                        const row = results[i];
                        
                        console.log(`Processing row ${i + 1}:`, row);
                        console.log('Row keys:', Object.keys(row));
                        console.log('Name:', row.name, 'Email:', row.email);
                        
                        // Simple filtering - skip rows without name or email, or header rows
                        if (!row.name || !row.email || 
                            row.name.toLowerCase().includes('name') || 
                            row.name.trim().startsWith('#')) {
                            console.log('Skipping row - missing data or header:', row);
                            continue;
                        }

                        try {
                            const batchValue = row.batch || row.batch_year || '';
                            const positionValue = row.current_role || row.current_position || '';
                            
                            console.log('Inserting with values:', {
                                name: row.name,
                                email: row.email,
                                batch: batchValue,
                                position: positionValue
                            });
                            
                            await db.query(
                                'INSERT INTO alumni (organization_id, name, email, batch_year, current_position, achievements, linkedin_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
                                [
                                    organization_id,
                                    row.name || '',
                                    row.email || '',
                                    batchValue,
                                    positionValue,
                                    row.achievements || '',
                                    row.linkedin_url || ''
                                ]
                            );
                            successCount++;
                            console.log(`Successfully inserted: ${row.name} with batch: ${batchValue}`);
                        } catch (error) {
                            errorCount++;
                            console.error(`Error inserting row ${i + 1}:`, error.message);
                            errors.push({
                                row: i + 1,
                                email: row.email,
                                error: error.message,
                                data: row
                            });
                        }
                    }

                    // Clean up uploaded file
                    fs.unlinkSync(req.file.path);

                    console.log('Final results:', { successCount, errorCount, totalRows: successCount + errorCount });

                    res.json({
                        successCount,
                        errorCount,
                        totalRows: successCount + errorCount,
                        errors
                    });
                } catch (error) {
                    console.error('Bulk upload processing error:', error);
                    res.status(500).json({ message: 'Error processing bulk upload' });
                }
            })
            .on('error', (error) => {
                console.error('CSV parsing error:', error);
                res.status(500).json({ message: 'Error parsing CSV file' });
            });
    } catch (error) {
        console.error('bulkUploadAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.updateAlumni = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, batch_year, current_position, achievements, linkedin_url } = req.body;

        const [result] = await db.query(
            'UPDATE alumni SET name = ?, email = ?, batch_year = ?, current_position = ?, achievements = ?, linkedin_url = ? WHERE id = ?',
            [name, email, batch_year, current_position, achievements, linkedin_url, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Alumni not found' });
        }

        res.json({ message: 'Alumni updated successfully' });
    } catch (error) {
        console.error('updateAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.deleteAlumni = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM alumni WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Alumni not found' });
        }

        res.json({ message: 'Alumni deleted successfully' });
    } catch (error) {
        console.error('deleteAlumni error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
