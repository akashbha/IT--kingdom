import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Production Server & Dist Serving Verification', () => {
  it('Express server boots, serves frontend dist folder, and handles /api/ routes', async () => {
    const testPort = 3899;
    const serverProc = spawn('node', ['server.js'], {
      cwd: rootDir,
      env: {
        ...process.env,
        PORT: String(testPort),
        NODE_ENV: 'test',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    try {
      // Wait for server to boot
      await new Promise((resolve, reject) => {
        let output = '';
        const timer = setTimeout(() => {
          reject(new Error(`Server start timeout. Output:\n${output}`));
        }, 25000);

        serverProc.stdout.on('data', (d) => {
          output += d.toString();
          if (output.includes('IT Kingdom Server running')) {
            clearTimeout(timer);
            resolve();
          }
        });
        serverProc.stderr.on('data', (d) => {
          output += d.toString();
        });
      });

      // 1. Verify /api/health
      const healthRes = await fetch(`http://127.0.0.1:${testPort}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthData = await healthRes.json();
      assert.equal(healthData.status, 'healthy');

      // 2. Verify static frontend index.html served on root /
      const rootRes = await fetch(`http://127.0.0.1:${testPort}/`);
      assert.equal(rootRes.status, 200);
      const htmlText = await rootRes.text();
      assert.ok(htmlText.includes('<div id="root">') || htmlText.includes('IT Kingdom'));

      // 3. Verify SPA fallback on frontend route /shop
      const shopRes = await fetch(`http://127.0.0.1:${testPort}/shop`);
      assert.equal(shopRes.status, 200);
      const shopHtml = await shopRes.text();
      assert.ok(shopHtml.includes('<div id="root">') || shopHtml.includes('IT Kingdom'));

      // 4. Verify API route /api/products returns products
      const prodRes = await fetch(`http://127.0.0.1:${testPort}/api/products`);
      assert.equal(prodRes.status, 200);
      const products = await prodRes.json();
      assert.ok(Array.isArray(products));
      assert.ok(products.some((p) => p.id === 'PRD-001'));
    } finally {
      serverProc.kill('SIGTERM');
    }
  });
});
