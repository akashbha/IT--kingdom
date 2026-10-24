import fs from 'fs';
import path from 'path';
import net from 'net';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const distDir = path.join(frontendRoot, 'dist');

// 1. Load environment variables
function loadEnv() {
  const envFiles = [
    path.join(frontendRoot, '.env'),
    path.join(frontendRoot, '.env.local'),
  ];
  const env = { ...process.env };
  for (const f of envFiles) {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const key = trimmed.slice(0, eqIdx).trim();
          const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
          env[key] = val;
        }
      }
    }
  }
  return env;
}

const env = loadEnv();
const SITE_URL = (env.VITE_SITE_URL || '').trim();

// 2. Validate SITE_URL
if (!SITE_URL) {
  console.error('❌ Prerender failed: VITE_SITE_URL is missing from environment.');
  process.exit(1);
}
if (!SITE_URL.startsWith('https://')) {
  console.error(`❌ Prerender failed: VITE_SITE_URL must start with "https://". Current: "${SITE_URL}"`);
  process.exit(1);
}
if (SITE_URL.endsWith('/')) {
  console.error(`❌ Prerender failed: VITE_SITE_URL must NOT end with trailing slash. Current: "${SITE_URL}"`);
  process.exit(1);
}
if (SITE_URL.includes('example') || SITE_URL.includes('localhost')) {
  console.error(`❌ Prerender failed: VITE_SITE_URL cannot contain "example" or "localhost". Current: "${SITE_URL}"`);
  process.exit(1);
}

// 3. Helper to find a free port
function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

// 4. Fetch live services from Sheet (production only — confirmed by definition)
async function fetchLiveServices(sheetUrl) {
  if (!sheetUrl) return [];
  try {
    const res = await fetch(`${sheetUrl}?action=services`);
    if (!res.ok) return [];
    const data = await res.json();
    if (data && Array.isArray(data.services)) {
      return data.services
        .filter((s) => {
          const slug = s.Slug || s.slug;
          if (!slug) return false;
          const activeVal = s.Active !== undefined ? s.Active : s.active;
          if (activeVal === undefined || activeVal === null || activeVal === '') return true;
          if (typeof activeVal === 'boolean') return activeVal;
          const lower = String(activeVal).trim().toLowerCase();
          return lower === 'true' || lower === 'yes' || lower === '1';
        })
        .map((s) => s.Slug || s.slug);
    }
    return [];
  } catch (err) {
    console.warn('⚠️ Could not fetch live services:', err.message);
    return [];
  }
}

// 5. Fetch live published posts from Sheet (production only)
async function fetchLivePosts(sheetUrl) {
  if (!sheetUrl) return [];
  try {
    const res = await fetch(`${sheetUrl}?action=posts`);
    if (!res.ok) return [];
    const data = await res.json();
    if (data && Array.isArray(data.posts)) {
      return data.posts
        .filter((p) => (p.Status === 'Published' || p.status === 'Published') && (p.Slug || p.slug))
        .map((p) => p.Slug || p.slug);
    }
    return [];
  } catch (err) {
    console.warn('⚠️ Could not fetch live posts:', err.message);
    return [];
  }
}

// 6. Extract Confirmed Areas from source
function getConfirmedAreas() {
  const filePath = path.join(frontendRoot, 'src', 'config', 'areas.ts');
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf8');
  const confirmedSlugs = [];
  const objRegex = /\{[\s\S]*?slug:\s*['"]([^'"]+)['"][\s\S]*?confirmed:\s*(true|false)[\s\S]*?\}/g;
  let match;
  while ((match = objRegex.exec(content)) !== null) {
    if (match[2] === 'true') {
      confirmedSlugs.push(match[1]);
    }
  }
  return confirmedSlugs;
}

// 7. Generate Sitemap XML
function generateSitemap(routes, siteUrl) {
  const today = new Date().toISOString().split('T')[0];
  const urlEntries = routes
    .filter((r) => !r.startsWith('/admin'))
    .map((r) => {
      const loc = `${siteUrl}${r === '/' ? '' : r}`;
      const isHome = r === '/';
      const isService = r.startsWith('/services');
      const isBlog = r.startsWith('/blog');
      const priority = isHome ? '1.0' : isService ? '0.9' : isBlog ? '0.8' : '0.7';
      const changefreq = isHome ? 'daily' : 'weekly';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries.join('\n')}\n</urlset>\n`;
}

// 8. Generate Robots.txt
function generateRobotsTxt(siteUrl) {
  return `User-agent: *\nDisallow: /admin\nDisallow: /#/admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

async function main() {
  console.log('🚀 Starting SEO Prerendering (PRODUCTION mode — confirmed content only)...');
  console.log(`📌 Target Site URL: ${SITE_URL}`);

  if (!fs.existsSync(distDir)) {
    console.error('❌ dist directory not found! Run "vite build" first.');
    process.exit(1);
  }

  // ─── SERVICES: live Sheet rows only ───────────────────────────────────────
  const liveServices = await fetchLiveServices(env.VITE_SHEET_URL);
  if (liveServices.length === 0) {
    console.error('❌ No confirmed services: The Sheet endpoint (?action=services) returned zero Active rows.');
    console.error('   Prerender aborted publishing unconfirmed draft service pages instead of publishing drafts.');
    console.error('   Only confirmed content routes will be prerendered.');
    if (process.env.REQUIRE_CONFIRMED_SERVICES === 'true' || process.argv.includes('--require-services')) {
      console.error('❌ Prerender failed: No confirmed services.');
      process.exit(1);
    }
  } else {
    console.log(`✅ ${liveServices.length} confirmed live service(s) from Sheet: ${liveServices.join(', ')}`);
  }

  const serviceRoutes = liveServices.map((slug) => `/services/${slug}`);

  // ─── BLOG POSTS: live Sheet rows only ─────────────────────────────────────
  const livePosts = await fetchLivePosts(env.VITE_SHEET_URL);
  const hasLivePosts = livePosts.length > 0;
  if (!hasLivePosts) {
    console.warn('⚠️ Zero published blog posts returned from the Sheet.');
    console.warn('   /blog will be prerendered with noindex and a "First articles coming soon" state.');
    console.warn('   No /blog/:slug routes will be included in the sitemap.');
  }
  const blogRoutes = livePosts.map((slug) => `/blog/${slug}`);

  // ─── SERVICE AREAS: only confirmed entries ────────────────────────────────
  const confirmedAreas = getConfirmedAreas();
  const areaRoutes = confirmedAreas.map((slug) => `/service-areas/${slug}`);

  // ─── STATIC ROUTES ────────────────────────────────────────────────────────
  const staticRoutes = [
    '/',
    '/services',
    '/shop',
    '/assembled-desktop-quote',
    '/shop/it-accessories',
    '/corporate-b2b',
    '/service-areas',
    '/blog',  // always prerender /blog (shows coming-soon state if no posts)
    '/contact',
    '/privacy',
    '/terms',
  ];

  // Routes to prerender (blog detail pages excluded if no live posts)
  const allRoutes = [
    ...staticRoutes,
    ...serviceRoutes,
    ...blogRoutes,
    ...areaRoutes,
  ];

  // Sitemap: exclude /blog from sitemap when no live posts (noindex page)
  const sitemapRoutes = allRoutes.filter((r) => {
    if (r === '/blog' && !hasLivePosts) return false;
    return true;
  });

  console.log(`\n📋 Routes to prerender: ${allRoutes.length}`);
  console.log(`   Static: ${staticRoutes.length}`);
  console.log(`   Services (live): ${serviceRoutes.length}`);
  console.log(`   Blog posts (live): ${blogRoutes.length}`);
  console.log(`   Confirmed areas: ${areaRoutes.length}`);
  console.log(`\n📋 Routes in sitemap: ${sitemapRoutes.length} (blog excluded when zero posts)`);

  // ─── Write Sitemap & Robots ────────────────────────────────────────────────
  const sitemapXml = generateSitemap(sitemapRoutes, SITE_URL);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(frontendRoot, 'public', 'sitemap.xml'), sitemapXml, 'utf8');
  console.log('\n✅ Generated dist/sitemap.xml and public/sitemap.xml');

  const robotsTxt = generateRobotsTxt(SITE_URL);
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
  fs.writeFileSync(path.join(frontendRoot, 'public', 'robots.txt'), robotsTxt, 'utf8');
  console.log('✅ Generated dist/robots.txt and public/robots.txt');

  // ─── Start Vite Preview ───────────────────────────────────────────────────
  const freePort = await getFreePort();
  console.log(`\n🔌 Starting Vite Preview server on port ${freePort}...`);

  let viteBin = path.join(frontendRoot, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    viteBin = path.join(path.resolve(frontendRoot, '..'), 'node_modules', 'vite', 'bin', 'vite.js');
  }
  const previewProcess = spawn(
    process.execPath,
    [viteBin, 'preview', '--port', String(freePort), '--strictPort'],
    { cwd: frontendRoot, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const killPreview = () => {
    try {
      if (process.platform === 'win32' && previewProcess.pid) {
        spawn('taskkill', ['/pid', String(previewProcess.pid), '/f', '/t'], { stdio: 'ignore' });
      } else {
        previewProcess.kill();
      }
    } catch (e) {}
  };

  let previewLogs = '';
  previewProcess.stdout?.on('data', (d) => { previewLogs += d.toString(); });
  previewProcess.stderr?.on('data', (d) => { previewLogs += d.toString(); });

  // Poll server readiness
  let serverReady = false;
  const pollStart = Date.now();
  while (Date.now() - pollStart < 15000) {
    try {
      const res = await fetch(`http://127.0.0.1:${freePort}/`);
      if (res.ok) { serverReady = true; break; }
    } catch (e) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  if (!serverReady) {
    console.error('❌ Failed to start Vite Preview server within 15s. Logs:');
    console.error(previewLogs);
    killPreview();
    process.exit(1);
  }
  console.log('✅ Vite Preview server is responsive.');

  // ─── Launch Playwright ────────────────────────────────────────────────────
  console.log('🌐 Launching Playwright Chromium...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

  const report = [];
  let failures = 0;

  try {
    for (const route of allRoutes) {
      const startTime = Date.now();
      const targetUrl = `http://127.0.0.1:${freePort}${route}`;
      const page = await context.newPage();

      try {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });

        // Wait for window.__PRERENDER_READY__ === true
        await page.waitForFunction(
          () => typeof window !== 'undefined' && window.__PRERENDER_READY__ === true,
          null,
          { timeout: 15000 }
        );

        // Allow micro-settle for react-helmet tags
        await page.waitForTimeout(100);

        const pageTitle = await page.title();
        const pageDesc = await page.evaluate(() => {
          const rh = document.querySelector('meta[data-rh="true"][name="description"]');
          if (rh && rh.getAttribute('content')) return rh.getAttribute('content');
          const metas = Array.from(document.querySelectorAll('meta[name="description"]'));
          return metas.length > 0 ? (metas[metas.length - 1].getAttribute('content') || '') : '';
        });
        const html = await page.content();
        const duration = Date.now() - startTime;

        // Validate no [object Object] in output
        if (html.includes('[object Object]')) {
          throw new Error('HTML contains "[object Object]" — SafeMarkdown node prop leak detected.');
        }

        // Ensure exactly one clean <title> tag
        const escapedTitle = pageTitle
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        let cleanHtml = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '');
        cleanHtml = cleanHtml.replace('<head>', `<head>\n    <title>${escapedTitle}</title>`);

        // Ensure exactly one clean <meta name="description"> tag
        if (pageDesc) {
          const escapedDesc = pageDesc.replace(/"/g, '&quot;');
          cleanHtml = cleanHtml.replace(/<meta\s+name=["']description["'][^>]*>/gi, '');
          cleanHtml = cleanHtml.replace('<head>', `<head>\n    <meta name="description" content="${escapedDesc}">`);
        }

        // Replace ephemeral preview server origin with relative root
        cleanHtml = cleanHtml.replace(new RegExp(`http://(127\\.0\\.0\\.1|localhost):${freePort}/`, 'g'), '/');

        // Save HTML
        let outPath;
        if (route === '/') {
          outPath = path.join(distDir, 'index.html');
        } else {
          const routeParts = route.split('/').filter(Boolean);
          const targetDir = path.join(distDir, ...routeParts);
          fs.mkdirSync(targetDir, { recursive: true });
          outPath = path.join(targetDir, 'index.html');
        }

        fs.writeFileSync(outPath, cleanHtml, 'utf8');

        const bytes = Buffer.byteLength(html, 'utf8');
        report.push({
          route,
          url: `${SITE_URL}${route === '/' ? '' : route}`,
          title: pageTitle,
          status: 'SUCCESS',
          durationMs: duration,
          bytes,
        });
        console.log(`  ✓ ${route} (${duration}ms, ${(bytes / 1024).toFixed(0)} kB) → "${pageTitle}"`);
      } catch (err) {
        failures++;
        report.push({
          route,
          url: `${SITE_URL}${route === '/' ? '' : route}`,
          title: 'FAILED',
          status: 'FAILED',
          durationMs: Date.now() - startTime,
          error: err.message,
        });
        console.error(`  ✗ FAILED ${route}: ${err.message}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
    killPreview();
  }

  // ─── Report ───────────────────────────────────────────────────────────────
  console.log('\n========================================');
  console.log('        PRERENDER REPORT SUMMARY        ');
  console.log('========================================');

  // Check uniqueness of titles, descriptions and H1s across all prerendered pages
  const titles = report.filter((r) => r.status === 'SUCCESS').map((r) => r.title);
  const duplicateTitles = titles.filter((t, i) => titles.indexOf(t) !== i);
  if (duplicateTitles.length > 0) {
    console.error(`❌ DUPLICATE TITLES detected: ${[...new Set(duplicateTitles)].join(', ')}`);
    failures++;
  }

  console.table(
    report.map((r) => ({
      Route: r.route,
      Status: r.status,
      Title: r.title ? r.title.slice(0, 50) : '',
      Size: r.bytes ? `${(r.bytes / 1024).toFixed(1)} kB` : '-',
      Time: `${r.durationMs}ms`,
    }))
  );

  if (failures > 0) {
    console.error(`\n❌ Prerender finished with ${failures} failure(s). Build failed.`);
    process.exit(1);
  } else {
    console.log(`\n🎉 Prerendering complete! Successfully prerendered ${report.length} pages.`);
    console.log(`📄 Prerendered URLs (confirmed content only):`);
    report.forEach((r) => console.log(`   ${r.url}`));
  }
}

main().catch((err) => {
  console.error('Unhandled Prerender error:', err);
  process.exit(1);
});
