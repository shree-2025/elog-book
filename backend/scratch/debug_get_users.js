const db = require('../db');
const { getUsers } = require('../controllers/userController');

// Mock request and response
const req = {
    user: {
        id: 1, // Let's check a mock admin user
        role: 'ADMIN',
        organizationId: 1
    },
    query: {
        page: '1',
        limit: '10',
        roles: 'STUDENT'
    }
};

const res = {
    status: function(code) {
        console.log('STATUS:', code);
        return this;
    },
    json: function(data) {
        console.log('JSON RESULT:', JSON.stringify(data, null, 2));
    }
};

async function run() {
    try {
        console.log('Running debug on getUsers...');
        await getUsers(req, res);
        process.exit(0);
    } catch (err) {
        console.error('EXCEPTION:', err);
        process.exit(1);
    }
}

run();
