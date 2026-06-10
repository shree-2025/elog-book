const db = require('./db');
const departmentController = require('./controllers/departmentController');

async function debugListStudents() {
    const req = {
        params: { deptId: '1' },
        user: { id: 1, role: 'FACULTY', departmentId: 1 }
    };
    const res = {
        status: function (code) {
            this.statusCode = code;
            return this;
        },
        json: function (data) {
            console.log('Response Status:', this.statusCode);
            console.log('Response Data:', JSON.stringify(data, null, 2));
        }
    };

    try {
        console.log('Running departmentController.listStudents...');
        await departmentController.listStudents(req, res);
    } catch (error) {
        console.error('CAUGHT ERROR:', error);
    } finally {
        process.exit(0);
    }
}

debugListStudents();
