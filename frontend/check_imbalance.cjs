const fs = require('fs');
const content = fs.readFileSync('d:/Projects/elog/frontend/pages/student/ClinicalExperience.tsx', 'utf8');

let braces = 0;
let parens = 0;
let tags = [];

const lines = content.split('\n');
lines.forEach((line, i) => {
    for (let char of line) {
        if (char === '{') braces++;
        if (char === '}') braces--;
        if (char === '(') parens++;
        if (char === ')') parens--;
    }
    
    // Simple tag counter
    const tagMatches = line.match(/<([a-zA-Z0-9]+)|<\/([a-zA-Z0-9]+)>/g);
    if (tagMatches) {
        tagMatches.forEach(tag => {
            if (tag.startsWith('</')) {
                const name = tag.slice(2, -1);
                if (tags.length > 0 && tags[tags.length - 1] === name) {
                    tags.pop();
                } else {
                    console.log(`Mismatch at line ${i + 1}: found ${tag}, expected ${tags.length > 0 ? '</' + tags[tags.length - 1] + '>' : 'none'}`);
                }
            } else if (!tag.endsWith('/>')) {
                const name = tag.slice(1);
                // Skip self-closing like <input ... /> which might not have /> in the regex match if it spans multiple lines
                if (!line.includes('/>') || line.indexOf(tag) < line.indexOf('/>')) {
                     // Very crude, but let's see
                     if (!['img', 'br', 'hr', 'input'].includes(name.toLowerCase())) {
                         tags.push(name);
                     }
                }
            }
        });
    }
    
    if (braces < 0) console.log(`Brace imbalance at line ${i + 1}: ${braces}`);
    if (parens < 0) console.log(`Paren imbalance at line ${i + 1}: ${parens}`);
});

console.log(`Final counts: braces=${braces}, parens=${parens}, open tags=${tags.join(', ')}`);
