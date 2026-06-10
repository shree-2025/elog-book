const express = require('express');
const subjectRoutes = require('./routes/subjectRoutes');
const app = express();
app.use('/api/subjects', subjectRoutes);

console.log('Routes in /api/subjects:');
subjectRoutes.stack.forEach(r => {
    if (r.route && r.route.path) {
        console.log(`${Object.keys(r.route.methods).join(',').toUpperCase()} /api/subjects${r.route.path}`);
    }
});
process.exit(0);
