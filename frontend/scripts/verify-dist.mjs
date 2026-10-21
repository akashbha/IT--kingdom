import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const distDir = path.join(frontendRoot, 'dist');

function loadSiteUrl() {
  const envFiles = [
    path.join(frontendRoot, '.env'),
    path.join(frontendRoot, '.env.local'),
  ];
  let siteUrl = process.env.VITE_SITE_URL || '';
  for (const f of envFiles) {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('VITE_SITE_URL=')) {
          siteUrl = trimmed.slice('VITE_SITE_URL='.length).trim().replace(/^["']|["']$/g, '');
        }
      }
    }
  }
  return (siteUrl || 'https://itkingdom.in').replace(/\/+$/, '');
}
const SITE_URL = loadSiteUrl();

function findHtmlFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findHtmlFiles(fullPath, fileList);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

function extractVisibleText(html) {
  const withoutHead = html.replace(/<head[\s\S]*?<\/head>/gi, '');
  const clean = withoutHead
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  const words = clean.split(/\s+/).filter((w) => w.length > 0);
  return { text: clean, wordCount: words.length };
}

function auditHtmlFile(filePath) {
  const relPath = path.relative(distDir, filePath).replace(/\\/g, '/');
  const html = fs.readFileSync(filePath, 'utf8');

  // 1. Single H1 check
  const h1Matches = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || [];
  const h1Count = h1Matches.length;
  const h1Text = h1Matches.length > 0 ? h1Matches[0].replace(/<[^>]+>/g, '').trim() : '';

  // 2. Title <= 60 chars check
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  const titleLen = title.length;
  const titleValid = titleLen > 0 && titleLen <= 60;

  // 3. Description 70-160 chars check
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content="([^"]*)"/i) ||
                    html.match(/<meta\s+name=["']description["']\s+content='([^']*)'/i) ||
                    html.match(/<meta\s+content="([^"]*)"\s+name=["']description["']/i) ||
                    html.match(/<meta\s+content='([^']*)'\s+name=["']description["']/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  const descLen = desc.length;
  const descValid = descLen >= 70 && descLen <= 160;

  // 4. Absolute Canonical check
  const canonMatch = html.match(/<link\s+rel=["']canonical["']\s+href="([^"]*)"/i) ||
                     html.match(/<link\s+rel=["']canonical["']\s+href='([^']*)'/i) ||
                     html.match(/<link\s+href="([^"]*)"\s+rel=["']canonical["']/i) ||
                     html.match(/<link\s+href='([^']*)'\s+rel=["']canonical["']/i);
  const canonical = canonMatch ? canonMatch[1].trim() : '';
  const canonValid = canonical.startsWith(SITE_URL);

  // 5. Valid JSON-LD check
  let jsonLdValid = true;
  let jsonLdCount = 0;
  const jsonLdRegex = /<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = jsonLdRegex.exec(html)) !== null) {
    jsonLdCount++;
    try {
      JSON.parse(match[1]);
    } catch (e) {
      jsonLdValid = false;
    }
  }

  // 6. No localhost / example.com check
  const hasLocalhost = html.toLowerCase().includes('localhost');
  const hasExample = html.toLowerCase().includes('example.com') || html.toLowerCase().includes('example.org');
  const cleanOrigins = !hasLocalhost && !hasExample;

  // 7. Visible word count >= 150 words (content pages)
  const isErrorPage = relPath.includes('404');
  const { wordCount } = extractVisibleText(html);
  const wordCountValid = isErrorPage || wordCount >= 150;

  // 8. No [object Object] in HTML (SafeMarkdown node prop leak)
  const hasObjectObject = html.includes('[object Object]');

  const passed =
    h1Count === 1 &&
    titleValid &&
    descValid &&
    canonValid &&
    jsonLdValid &&
    cleanOrigins &&
    wordCountValid &&
    !hasObjectObject;

  return {
    relPath,
    h1Count,
    h1Text: h1Text.slice(0, 30),
    fullH1: h1Text,
    title,
    titleLen,
    desc,
    descLen,
    canonical: canonical ? (canonical.length > 32 ? '...' + canonical.slice(-28) : canonical) : 'MISSING',
    jsonLdCount,
    jsonLdValid,
    cleanOrigins,
    wordCount,
    hasObjectObject,
    passed,
    issues: [
      h1Count !== 1 ? `H1 count: ${h1Count}` : null,
      !titleValid ? `Title len: ${titleLen}` : null,
      !descValid ? `Desc len: ${descLen}` : null,
      !canonValid ? `Bad canonical: ${canonical}` : null,
      !jsonLdValid ? `Invalid JSON-LD` : null,
      !cleanOrigins ? `Contains localhost/example` : null,
      !wordCountValid ? `Low word count: ${wordCount}` : null,
      hasObjectObject ? `Contains [object Object]` : null,
    ].filter(Boolean),
  };
}

async function runVerification() {
  console.log('🔍 Running dist verification audit across prerendered HTML...');
  const files = findHtmlFiles(distDir);
  if (files.length === 0) {
    console.error('❌ No HTML files found in dist directory!');
    process.exit(1);
  }

  const results = files.map(auditHtmlFile);
  let failed = 0;

  // ─── Per-page audit table ──────────────────────────────────────────────────
  console.log('\n========================================================================================');
  console.log('                            DIST AUDIT VERIFICATION TABLE                              ');
  console.log('========================================================================================');
  console.table(
    results.map((r) => ({
      Page: r.relPath,
      H1: r.h1Count === 1 ? '1 ✓' : `${r.h1Count} ✗`,
      'Title (<=60)': `${r.titleLen} ${r.titleLen <= 60 ? '✓' : '✗'}`,
      'Desc (70-160)': `${r.descLen} ${r.descLen >= 70 && r.descLen <= 160 ? '✓' : '✗'}`,
      Canonical: r.canonical.startsWith(SITE_URL) || r.canonical.startsWith('...') ? '✓' : '✗',
      'JSON-LD': r.jsonLdValid ? `${r.jsonLdCount} ✓` : '✗ INVALID',
      'No Local/Ex': r.cleanOrigins ? '✓' : '✗',
      'Words (>=150)': `${r.wordCount} ${r.wordCount >= 150 || r.relPath.includes('404') ? '✓' : '✗'}`,
      'No [obj]': r.hasObjectObject ? '✗ FOUND' : '✓',
      Status: r.passed ? 'PASS' : 'FAIL',
    }))
  );

  // ─── Page → Title → Description table ─────────────────────────────────────
  console.log('\n========================================================================================');
  console.log('                         PAGE → TITLE → DESCRIPTION REFERENCE                         ');
  console.log('========================================================================================');
  console.table(
    results.map((r) => ({
      Page: r.relPath,
      Title: r.title.slice(0, 55),
      Description: r.desc.slice(0, 80),
    }))
  );

  // ─── Uniqueness checks ─────────────────────────────────────────────────────
  console.log('\n--- Uniqueness Checks ---');

  const allTitles = results.map((r) => r.title).filter(Boolean);
  const dupTitles = allTitles.filter((t, i) => allTitles.indexOf(t) !== i);
  if (dupTitles.length > 0) {
    failed++;
    const uniqueDups = [...new Set(dupTitles)];
    console.error(`❌ DUPLICATE TITLES (${uniqueDups.length}): ${uniqueDups.join(' | ')}`);
    uniqueDups.forEach((dup) => {
      const pages = results.filter((r) => r.title === dup).map((r) => r.relPath);
      console.error(`   "${dup}" → ${pages.join(', ')}`);
    });
  } else {
    console.log('✓ All titles are unique.');
  }

  const allDescs = results.map((r) => r.desc).filter(Boolean);
  const dupDescs = allDescs.filter((d, i) => allDescs.indexOf(d) !== i);
  if (dupDescs.length > 0) {
    failed++;
    const uniqueDups = [...new Set(dupDescs)];
    console.error(`❌ DUPLICATE DESCRIPTIONS (${uniqueDups.length}):`);
    uniqueDups.forEach((dup) => {
      const pages = results.filter((r) => r.desc === dup).map((r) => r.relPath);
      console.error(`   "${dup.slice(0, 60)}..." → ${pages.join(', ')}`);
    });
  } else {
    console.log('✓ All descriptions are unique.');
  }

  const allH1s = results.map((r) => r.fullH1 || r.h1Text).filter(Boolean);
  const dupH1s = allH1s.filter((h, i) => allH1s.indexOf(h) !== i);
  if (dupH1s.length > 0) {
    failed++;
    const uniqueDups = [...new Set(dupH1s)];
    console.error(`❌ DUPLICATE H1s (${uniqueDups.length}): ${uniqueDups.join(' | ')}`);
    uniqueDups.forEach((dup) => {
      const pages = results.filter((r) => (r.fullH1 || r.h1Text) === dup).map((r) => r.relPath);
      console.error(`   "${dup}" → ${pages.join(', ')}`);
    });
  } else {
    console.log('✓ All H1s are unique.');
  }

  // ─── Per-file failures ─────────────────────────────────────────────────────
  for (const r of results) {
    if (!r.passed) {
      failed++;
      console.error(`❌ Issues in ${r.relPath}: ${r.issues.join(', ')}`);
    }
  }

  if (failed > 0) {
    console.error(`\n❌ Verification failed with ${failed} failing check(s).`);
    process.exit(1);
  } else {
    console.log(`\n🎉 Verification SUCCESS: All ${results.length} HTML pages pass all SEO criteria!`);
  }
}

runVerification().catch((e) => {
  console.error(e);
  process.exit(1);
});
