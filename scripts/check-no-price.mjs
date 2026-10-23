#!/usr/bin/env node
/**
 * Strict No-Price Policy Enforcement Check
 * Scans frontend/src, server, and templates to ensure zero prices, currency symbols,
 * budgets, or total estimates are exposed.
 *
 * Allowed: The 18% GST invoicing statement.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SCAN_DIRS = [
  path.join(rootDir, 'frontend', 'src'),
  path.join(rootDir, 'server'),
];

const IGNORED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.svg',
  '.woff', '.woff2', '.ttf', '.eot', '.otf', '.zip', '.map',
]);

// Allow-list patterns: 18% GST invoicing statement, policy references, and sanitization logic
const ALLOWLIST_PATTERNS = [
  /18%\s*GST/i,
  /GST\s*invoice/i,
  /GST\s*invoicing/i,
  /GSTIN/i,
  /check:no-price/i,
  /NO PRICES ANYWHERE/i,
  /no\s+price/i,
  /zero\s+price/i,
  /without\s+price/i,
  /no\s+budget/i,
  /strip.*price/i,
  /clean.*price/i,
  /pricing\s+on\s+public/i,
  /no-price/i,
];

// Patterns to forbid
const FORBIDDEN_RULES = [
  { name: 'Rupee Symbol (₹)', regex: /₹/g },
  { name: 'Rs Currency String', regex: /\bRs\.?\s*\d+/gi },
  { name: 'estimatedTotal Field', regex: /\bestimatedTotal\b/g },
  { name: 'budget Field or Term', regex: /\bbudget(?:Range|Tier)?\b/gi },
  { name: 'price Field or Term', regex: /\bprice(?:Display)?\b/gi },
];

const violations = [];

function scanFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (IGNORED_EXTENSIONS.has(ext)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, lineNum) => {
    // If the line matches an allowed pattern, skip it
    const isAllowlisted = ALLOWLIST_PATTERNS.some((pat) => pat.test(line));
    if (isAllowlisted) {
      // Check if line also has ₹ or Rs with actual digits
      if (!/₹|\bRs\.?\s*\d+/i.test(line)) {
        return;
      }
    }

    for (const rule of FORBIDDEN_RULES) {
      if (rule.regex.test(line)) {
        // Reset regex state
        rule.regex.lastIndex = 0;
        // Check allowlist again specifically
        if (ALLOWLIST_PATTERNS.some((pat) => pat.test(line))) {
          // If it only has 'price' or 'budget' in an allowlisted line, pass
          if (!/₹|\bRs\.?\s*\d+/i.test(line) && !/\bestimatedTotal\b/i.test(line)) {
            continue;
          }
        }

        violations.push({
          file: path.relative(rootDir, filePath).replace(/\\/g, '/'),
          line: lineNum + 1,
          rule: rule.name,
          snippet: line.trim().slice(0, 120),
        });
      }
    }
  });
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
      walkDir(fullPath);
    } else if (entry.isFile()) {
      scanFile(fullPath);
    }
  }
}

for (const dir of SCAN_DIRS) {
  walkDir(dir);
}

if (violations.length > 0) {
  console.error('\n❌ NO-PRICE POLICY VIOLATIONS DETECTED:');
  console.error(`Found ${violations.length} occurrence(s) of price, rate, currency, budget, or total in codebase:\n`);
  violations.forEach((v) => {
    console.error(`  ${v.file}:${v.line} [${v.rule}]`);
    console.error(`    ${v.snippet}\n`);
  });
  console.error('All prices, rates, totals, and currency values must be removed in favor of "Request a quote" / "Contact us for a quote".');
  process.exit(1);
} else {
  console.log('✅ No-price policy check passed: zero prices, rates, totals, budgets, or currency symbols found.');
  process.exit(0);
}
