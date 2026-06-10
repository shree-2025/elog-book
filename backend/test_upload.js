const fs = require('fs');
const path = require('path');
const http = require('http');

async function testUpload() {
    try {
        const fetch = (await import('node-fetch')).default || global.fetch;
        const FormData = require('form-data');

        // Create a dummy file
        const filePath = path.join(__dirname, 'dummy.txt');
        fs.writeFileSync(filePath, 'Hello world');

        console.log('Dummy file created. Logging in...');

        // Login
        const loginRes = await fetch('http://localhost:5002/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'mrgondane9951@gmail.com', password: 'password123' }) // Need a valid user
        });

        console.log(loginRes.status);
        const loginData = await loginRes.json();
        console.log(loginData);

        if (loginData.token) {
            console.log('Login success');

            // Upload
            const form = new FormData();
            form.append('department', 'General Medicine');
            form.append('competencyCode', 'GM1');
            form.append('activityType', 'CLINICAL');
            form.append('participationLevel', 'OBSERVED');
            form.append('date', '2026-02-23');
            form.append('durationMinutes', '60');
            form.append('caseDescription', 'Test description Test description Test description Test description');
            form.append('evidence', fs.createReadStream(filePath));

            const uploadRes = await fetch('http://localhost:5002/api/logs', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${loginData.token}`,
                    ...form.getHeaders()
                },
                body: form
            });

            console.log('Upload status:', uploadRes.status);
            const uploadData = await uploadRes.json();
            console.log('Upload response:', uploadData);
        }

        fs.unlinkSync(filePath);
    } catch (err) {
        console.error(err);
    }
}

testUpload();
