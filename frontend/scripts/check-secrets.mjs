import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');

const FORBIDDEN_PATTERNS = ['VITE_ADMIN', 'Admin@123', 'ADMIN_KEY'];
const DIRS_TO_SCAN = ['src', 'dist'];
const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.svg',
  '.woff', '.woff2', '.ttf', '.eot', '.otf', '.zip', '.map'
]);

const violations = [];

// Requirement 0: Check VITE_SITE_URL configuration
function getSiteUrl() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL.trim();
  const envFiles = [
    path.join(frontendRoot, '.env.local'),
    path.join(frontendRoot, '.env'),
    path.resolve(frontendRoot, '..', '.env.local'),
    path.resolve(frontendRoot, '..', '.env'),
  ];
  for (const envFile of envFiles) {
    if (fs.existsSync(envFile)) {
      const content = fs.readFileSync(envFile, 'utf8');
      const match = content.match(/^VITE_SITE_URL=(.+)$/m);
      if (match && match[1]) {
        return match[1].trim().replace(/^["']|["']$/g, '');
      }
    }
  }
  return 'https://itkingdom.in';
}

const siteUrl = getSiteUrl();
if (!siteUrl) {
  console.error('\n❌ BUILD PRECHECK FAILED: VITE_SITE_URL is missing.');
  console.error('Action required: Set VITE_SITE_URL in .env.local to an absolute https origin with no trailing slash.\n');
  process.exit(1);
} else if (!siteUrl.startsWith('https://')) {
  console.error(`\n❌ BUILD PRECHECK FAILED: VITE_SITE_URL must start with "https://". Current value: "${siteUrl}"`);
  process.exit(1);
} else if (siteUrl.endsWith('/')) {
  console.error(`\n❌ BUILD PRECHECK FAILED: VITE_SITE_URL must NOT contain a trailing slash. Current value: "${siteUrl}"`);
  process.exit(1);
} else if (siteUrl.includes('example') || siteUrl.includes('localhost')) {
  console.error(`\n❌ BUILD PRECHECK FAILED: VITE_SITE_URL must not contain "example" or "localhost". Current value: "${siteUrl}"`);
  process.exit(1);
} else {
  console.log(`✅ Site URL check passed: ${siteUrl}`);
}

function scanDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      scanDirectory(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (BINARY_EXTENSIONS.has(ext)) continue;

      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const pattern of FORBIDDEN_PATTERNS) {
          if (content.includes(pattern)) {
            const lines = content.split('\n');
            lines.forEach((line, index) => {
              if (line.includes(pattern)) {
                violations.push({
                  file: path.relative(frontendRoot, fullPath),
                  line: index + 1,
                  pattern,
                  snippet: line.trim().slice(0, 100),
                });
              }
            });
          }
        }
      } catch (err) {
        // Skip unreadable files
      }
    }
  }
}

for (const dirName of DIRS_TO_SCAN) {
  scanDirectory(path.join(frontendRoot, dirName));
}

if (violations.length > 0) {
  console.error('\n❌ BUILD PRECHECK FAILED: Prohibited admin secret patterns detected:');
  for (const v of violations) {
    console.error(`   - ${v.file}:${v.line} matches "${v.pattern}"`);
    if (v.snippet) {
      console.error(`     Snippet: ${v.snippet}`);
    }
  }
  console.error('\nAction required: Delete all hardcoded admin secrets and references before building.\n');
  process.exit(1);
} else {
  console.log('✅ Secrets check passed: src/ and dist/ are clean of admin secrets.');
  process.exit(0);
}
