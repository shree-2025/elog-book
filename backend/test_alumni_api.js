const http = require('http');

// Simple fetch-like using http module to avoid dependencies
const options = {
    hostname: 'localhost',
    port: 5002,
    path: '/api/alumni',
    method: 'GET',
    headers: {
        'Authorization': 'Bearer ' + process.argv[2] // Pass token as arg
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Body:', data);
        process.exit(0);
    });
});

req.on('error', (e) => {
    console.error('Problem with request:', e.message);
    process.exit(1);
});

req.end();
