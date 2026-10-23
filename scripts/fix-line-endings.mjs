import fs from 'fs';
import path from 'path';

function fixFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('\r\n')) {
    fs.writeFileSync(file, content.replace(/\r\n/g, '\n'), 'utf8');
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx?|jsx?|json|css|md|html)$/.test(entry.name)) fixFile(full);
  }
}

walk('.');
console.log('Normalized line endings to LF.');
