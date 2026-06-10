require('dotenv').config();
const fetch = require('node-fetch');
const API_URL = process.env.API_URL || 'http://localhost:5002/api';
(async () => {
  try {
    // Login as admin (replace with actual admin credentials if different)
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'password123' })
    });
    if (!loginRes.ok) { throw new Error('Login failed: ' + loginRes.status); }
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('Login successful, token obtained');
    // Fetch organization
    const orgRes = await fetch(`${API_URL}/organization`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const orgData = await orgRes.json();
    console.log('Organization response status:', orgRes.status);
    console.log('Organization data:', orgData);
  } catch (e) {
    console.error('Error:', e);
  }
})();
