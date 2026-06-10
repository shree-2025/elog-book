const http = require('http');

const options = {
    hostname: 'localhost',
    port: 5002,
    path: '/api/organization',
    method: 'GET',
    headers: {
        'Authorization': 'Bearer test'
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
    console.error('Request error:', e.message);
    process.exit(1);
});

req.end();
