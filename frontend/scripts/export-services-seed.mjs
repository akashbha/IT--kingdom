import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

// Read fallbackServices.ts
const fallbackFilePath = path.resolve(__dirname, '..', 'src', 'data', 'fallbackServices.ts');
const content = fs.readFileSync(fallbackFilePath, 'utf8');

// Parse items from FALLBACK_SERVICES
// Using regex to robustly extract objects
const items = [];
const objRegex = /\{\s*name:\s*['"]([^'"]+)['"],\s*slug:\s*['"]([^'"]+)['"],\s*icon:\s*['"]([^'"]+)['"],\s*confirmed:\s*(true|false),\s*short:\s*['"]([^'"]+)['"],\s*long:\s*`([^`]+)`\s*\}/g;

let match;
let order = 1;
while ((match = objRegex.exec(content)) !== null) {
  items.push({
    active: 'FALSE', // PROPOSAL: owner must confirm each by setting to TRUE in Sheet
    order: order++,
    name: match[1],
    slug: match[2],
    icon: match[3],
    short: match[5],
    long: match[6],
  });
}

function escapeCsvField(val) {
  if (val === undefined || val === null) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

// Build CSV rows
const header = ['Active', 'Order', 'Name', 'Slug', 'Icon', 'Short description', 'Long description'];
const rows = [header.join(',')];

for (const item of items) {
  rows.push([
    item.active,
    item.order,
    escapeCsvField(item.name),
    escapeCsvField(item.slug),
    escapeCsvField(item.icon),
    escapeCsvField(item.short),
    escapeCsvField(item.long),
  ].join(','));
}

const csvOutput = rows.join('\n') + '\n';

// Write to both services-seed.PROPOSAL.csv and services-seed.csv for convenience
const proposalPath = path.join(projectRoot, 'services-seed.PROPOSAL.csv');
const seedPath = path.join(projectRoot, 'services-seed.csv');

fs.writeFileSync(proposalPath, csvOutput, 'utf8');
fs.writeFileSync(seedPath, csvOutput, 'utf8');

console.log(`✅ Exported ${items.length} proposed service definitions to:`);
console.log(`   - ${proposalPath}`);
console.log(`   - ${seedPath}`);
console.log('📌 NOTE: All records have Active=FALSE (PROPOSAL). The owner must confirm and set Active=TRUE in Google Sheet.');
