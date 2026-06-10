const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate a test faculty token
const token = jwt.sign(
    { id: 2, role: 'FACULTY', email: 'faculty.med@example.com', organizationId: 1, department: 'Medicine' },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '1h' }
);

async function testCreate() {
    try {
        const createReq = await fetch('http://localhost:5002/api/users/create', {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test Year Student',
                email: `test.year.${Date.now()}@example.com`,
                role: 'STUDENT',
                department: 'Medicine',
                academicYear: 'Second Year',
                mentorId: 2
            })
        });
        
        const createRes = await createReq.json();
        console.log('Created:', createRes);
        
        // Fetch to verify
        const listReq = await fetch('http://localhost:5002/api/users', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const listRes = await listReq.json();
        const latest = listRes.find(u => u.name === 'Test Year Student');
        console.log('Fetched Academic Year:', latest.academic_year);
        
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testCreate();

testCreate();
