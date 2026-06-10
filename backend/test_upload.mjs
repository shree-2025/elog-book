import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testUpload() {
    try {
        const filePath = path.join(__dirname, 'dummy.txt');
        fs.writeFileSync(filePath, 'Hello world');

        console.log('Dummy file created. Attempting login...');

        const loginRes = await fetch('http://localhost:5002/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'mrmukeshgondane@gmail.com', password: 'password123' }) // Need a real user
        });

        const loginData = await loginRes.json();
        console.log('Login Response:', loginData);

        if (loginData.token) {
            console.log('Login success');

            const form = new FormData();
            form.append('department', 'General Medicine');
            form.append('competencyCode', 'GM1');
            form.append('activityType', 'CLINICAL');
            form.append('participationLevel', 'OBSERVED');
            form.append('date', '2026-02-23');
            form.append('durationMinutes', '60');
            form.append('caseDescription', 'Test description Test description Test description');

            // Node's native fetch FormData expects a Blob or File. Buffer alone won't work perfectly in simple append.
            const buffer = fs.readFileSync(filePath);
            const blob = new Blob([buffer], { type: 'text/plain' });
            form.append('evidence', blob, 'dummy.txt');

            console.log('Uploading log...');
            const uploadRes = await fetch('http://localhost:5002/api/logs', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${loginData.token}`
                },
                body: form
            });

            console.log('Upload status:', uploadRes.status);
            const text = await uploadRes.text();
            console.log('Upload response:', text);
        }

        fs.unlinkSync(filePath);
    } catch (err) {
        console.error(err);
    }
}

testUpload();
