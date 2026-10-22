import fs from 'fs';
import path from 'path';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walk('src');

const lucideImports = [];
const iconUsages = [];
const icon3dUsages = [];
const inlineSvgs = [];

for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');

  // Lucide imports
  const lucideMatch = content.match(/import\s+\{([^}]+)\}\s+from\s+['"]lucide-react['"]/);
  if (lucideMatch) {
    const icons = lucideMatch[1].split(',').map(s => s.trim().replace(/\s+as\s+\w+/, '')).filter(Boolean);
    lucideImports.push({ file: f, icons });
  }

  // <Icon ... name=... />
  const iconMatches = [...content.matchAll(/<Icon\b([^>]*)\/?>/g)];
  if (iconMatches.length > 0) {
    const names = iconMatches.map(m => {
      const n = m[1].match(/name=(?:\{([^}]+)\}|"([^"]+)"|'([^']+)')/);
      return n ? (n[1] || n[2] || n[3]) : 'unknown';
    });
    iconUsages.push({ file: f, count: iconMatches.length, names });
  }

  // <Icon3D ... name=... />
  const icon3dMatches = [...content.matchAll(/<Icon3D\b([^>]*)\/?>/g)];
  if (icon3dMatches.length > 0) {
    const names = icon3dMatches.map(m => {
      const n = m[1].match(/name=(?:\{([^}]+)\}|"([^"]+)"|'([^']+)')/);
      return n ? (n[1] || n[2] || n[3]) : 'unknown';
    });
    icon3dUsages.push({ file: f, count: icon3dMatches.length, names });
  }

  // inline svgs (excluding icons3d)
  if (!f.includes('icons3d')) {
    const svgMatches = [...content.matchAll(/<svg\b/g)];
    if (svgMatches.length > 0) {
      inlineSvgs.push({ file: f, count: svgMatches.length });
    }
  }
}

console.log('=== LUCIDE DIRECT IMPORTS (' + lucideImports.length + ' files) ===');
for (const l of lucideImports) {
  console.log(l.file + ' -> ' + l.icons.join(', '));
}

console.log('\n=== <Icon> USAGES (' + iconUsages.length + ' files) ===');
for (const i of iconUsages) {
  console.log(i.file + ' (' + i.count + ') -> ' + i.names.join(', '));
}

console.log('\n=== <Icon3D> USAGES (' + icon3dUsages.length + ' files) ===');
for (const i of icon3dUsages) {
  console.log(i.file + ' (' + i.count + ') -> ' + i.names.join(', '));
}

console.log('\n=== INLINE SVGS (' + inlineSvgs.length + ' files) ===');
for (const s of inlineSvgs) {
  console.log(s.file + ' (' + s.count + ' svgs)');
}
