import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testApi() {
    try {
        console.log('Reading .env...');
        const envPath = path.join(__dirname, '.env');
        let apiUrl = 'http://localhost:5000/api';

        if (fs.existsSync(envPath)) {
            const envContent = fs.readFileSync(envPath, 'utf8');
            const match = envContent.match(/VITE_API_URL=(.*)/);
            if (match) {
                apiUrl = match[1].trim();
            }
        }
        console.log('Using API URL:', apiUrl);

        // 1. Login
        console.log('Attempting Login...');
        const loginRes = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test@example.com',
                password: 'password'
            })
        });

        if (!loginRes.ok) {
            const err = await loginRes.text();
            throw new Error(`Login Failed: ${loginRes.status} ${err}`);
        }

        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('Login Successful. Token obtained.');

        // 2. Fetch Logs
        console.log('Fetching Logs...');
        const logsRes = await fetch(`${apiUrl}/logs`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!logsRes.ok) {
            const err = await logsRes.text();
            throw new Error(`Fetch Logs Failed: ${logsRes.status} ${err}`);
        }

        const logs = await logsRes.json();
        console.log(`Logs Fetched Successfully. Count: ${logs.length}`);
        console.log(logs);

    } catch (error) {
        console.error('Test Failed:', error.message);
    }
}

testApi();
