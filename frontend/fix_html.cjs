const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'Log_Book.html');
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(
    /body \{\s*margin: 0;\s*-webkit-print-color-adjust: exact\s*\}/g,
    'body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }'
);

content = content.replace(
    /-moz-font-feature-settings: "liga" 0\s*\}/g,
    '-moz-font-feature-settings: "liga" 0; font-feature-settings: "liga" 0; }'
);

content = content.replace(
    /@keyframes swing \{\s*0 \{/g,
    '@keyframes swing { 0% {'
);

content = content.replace(
    /@-webkit-keyframes swing \{\s*0 \{/g,
    '@-webkit-keyframes swing { 0% {'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed CSS syntax in Log_Book.html');
