const db = require('../db');

class BaseController {
    constructor() {
        this.db = db;
    }

    /**
     * Standard error handler for controllers
     */
    handleError(res, error, message = 'Internal server error') {
        console.error(error);
        return res.status(500).json({ message });
    }

    /**
     * Handle validation errors
     */
    handleValidationError(res, message) {
        return res.status(400).json({ message });
    }

    /**
     * Handle not found errors
     */
    handleNotFoundError(res, message = 'Resource not found') {
        return res.status(404).json({ message });
    }

    /**
     * Handle unauthorized errors
     */
    handleUnauthorizedError(res, message = 'Unauthorized') {
        return res.status(401).json({ message });
    }

    /**
     * Handle forbidden errors
     */
    handleForbiddenError(res, message = 'Access denied') {
        return res.status(403).json({ message });
    }

    /**
     * Get organization ID from request with fallback
     */
    getOrganizationId(req) {
        return req.user?.organization_id || 1;
    }

    /**
     * Execute database query with error handling
     */
    async executeQuery(query, params = []) {
        try {
            const [result] = await this.db.query(query, params);
            return result;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Validate required fields
     */
    validateRequiredFields(data, requiredFields) {
        const missingFields = requiredFields.filter(field => !data[field]);
        if (missingFields.length > 0) {
            throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
        }
    }

    /**
     * Send success response
     */
    sendSuccess(res, data, message = 'Success') {
        return res.json({ message, ...data });
    }

    /**
     * Send created response
     */
    sendCreated(res, data, message = 'Created successfully') {
        return res.status(201).json({ message, ...data });
    }
}

module.exports = BaseController;
