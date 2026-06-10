const fs = require('fs');
const content = fs.readFileSync('d:/Projects/elog/frontend/App.tsx', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('StudentDashboard')) {
        console.log(`Line ${i + 1}: ${JSON.stringify(lines[i])}`);
    }
}
