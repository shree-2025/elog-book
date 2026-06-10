const db = require('./db');
const departmentController = require('./controllers/departmentController');

async function verify() {
    console.log('Verifying listStudents SQL query...');
    const req = {
        params: { deptId: 4 },
        user: { id: 1, role: 'ADMIN' } // Using ADMIN to bypass access checks for testing query
    };
    const res = {
        json: (data) => {
            console.log('Success! Data received:', data.length, 'students');
            process.exit(0);
        },
        status: (code) => ({
            json: (err) => {
                console.error('Error!', code, err);
                process.exit(1);
            }
        })
    };

    try {
        await departmentController.listStudents(req, res);
    } catch (error) {
        console.error('Caught error:', error);
        process.exit(1);
    }
}

verify();
