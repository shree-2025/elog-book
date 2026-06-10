const db = require('../db');
const { getLogs } = require('../controllers/unifiedLogController');

async function run() {
    const req = { user: { id: 275, role: 'FACULTY' }, query: {} };
    const res = {
        json: (data) => console.log('Success, rows:', data.length),
        status: (code) => ({ json: (data) => console.log('Error', code, data) })
    };
    await getLogs(req, res);
    process.exit(0);
}
run();
