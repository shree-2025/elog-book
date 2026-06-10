
const fs = require('fs');
const path = require('path');

const filePath = path.resolve('d:/tejas/elog book/elog bookst/elog book/frontend/components/dashboard/StudentDashboard.tsx');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

let balance = 0;
let errors = [];
for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;
    balance += opens - closes;
    if (balance < 0) {
        errors.push(`Unbalanced at line ${i + 1}: balance=${balance}, line="${line.trim()}"`);
        balance = 0; // Reset to try to find next
    }
}
if (errors.length > 0) {
    console.log(errors.join('\n'));
} else {
    console.log(`Final balance: ${balance}`);
}
