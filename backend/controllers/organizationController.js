const db = require('../db');
const path = require('path');

exports.getOrganization = async (req, res) => {
    const orgId = req.user.organizationId || 1;
    console.log('[OrgController] getOrganization called, orgId:', orgId, 'user:', req.user.id, req.user.role);

    try {
        const [rows] = await db.query('SELECT * FROM organizations WHERE id = ?', [orgId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Organization not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateOrganization = async (req, res) => {
    const orgId = req.user.organizationId || 1;
    const { name, affiliation, contact_email, contact_phone, address } = req.body;
    const logoUrl = req.files && req.files['logo'] ? `/uploads/${req.files['logo'][0].filename}` : undefined;
    const logbookLogoUrl = req.files && req.files['logbook_logo'] ? `/uploads/${req.files['logbook_logo'][0].filename}` : undefined;

    if (req.user.role !== 'ADMIN' && req.user.role !== 'PRINCIPAL') {
        return res.status(403).json({ message: 'Only admins can update organization profile' });
    }

    try {
        let query = 'UPDATE organizations SET name = ?, affiliation = ?, contact_email = ?, contact_phone = ?, address = ?';
        let params = [name, affiliation, contact_email, contact_phone, address];

        if (logoUrl) {
            query += ', logo_url = ?';
            params.push(logoUrl);
        }
        if (logbookLogoUrl) {
            query += ', logbook_logo_url = ?';
            params.push(logbookLogoUrl);
        }

        query += ' WHERE id = ?';
        params.push(orgId);

        await db.query(query, params);

        // Audit Trail
        await db.query(
            'INSERT INTO audit_trails (organization_id, action, entity_id, entity_type, actor_id, actor_role, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [orgId, 'UPDATE_ORG', orgId, 'ORGANIZATION', req.user.id, req.user.role, `Updated college profile: ${name}`]
        );

        res.json({ message: 'College profile updated successfully', logoUrl, logbookLogoUrl });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
