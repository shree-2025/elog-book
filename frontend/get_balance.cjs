
const fs = require('fs');
const path = require('path');

const filePath = path.resolve('d:/tejas/elog book/elog bookst/elog book/frontend/components/dashboard/StudentDashboard.tsx');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

let balance = 0;
for (let i = 0; i < lines.length; i++) {
    const line = lines[i].split('//')[0]; // Simple ignore line comments
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;
    balance += opens - closes;
    console.log(`${i + 1}: balance=${balance}`);
}
