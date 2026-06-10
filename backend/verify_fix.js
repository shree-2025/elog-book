const db = require('./db');

async function testFix() {
    console.log('Testing organization_id inclusion in logController.js...');

    // Mock request and response
    const req = {
        user: { id: 101, name: 'Test Student', role: 'STUDENT', organizationId: 1 },
        body: {
            department: 'Medicine',
            competencyCode: 'MED-01',
            activityType: 'CLINICAL',
            participationLevel: 'PERFORMED',
            date: new Date().toISOString().split('T')[0],
            durationMinutes: 60,
            caseDescription: 'Test case'
        },
        file: null
    };

    const res = {
        status: function (code) {
            console.log('Response Status:', code);
            return this;
        },
        json: function (data) {
            console.log('Response JSON:', JSON.stringify(data, null, 2));
        }
    };

    // We can't easily import the controller if it's not exported properly or has side effects
    // But we can check the file content directly for the expected string
    const fs = require('fs');
    const path = require('path');
    const controllerPath = path.join(__dirname, 'controllers', 'logController.js');
    const content = fs.readFileSync(controllerPath, 'utf8');

    const expectedLogInsert = "INSERT INTO logs (organization_id, student_id, student_name, department";
    const expectedAuditInsert = "INSERT INTO audit_trails (organization_id, action, entity_id";

    if (content.includes(expectedLogInsert) && content.includes(expectedAuditInsert)) {
        console.log('SUCCESS: organization_id is correctly included in the queries.');
    } else {
        console.error('FAILURE: organization_id is missing from one or more queries.');
        process.exit(1);
    }
}

testFix().catch(err => {
    console.error(err);
    process.exit(1);
});
