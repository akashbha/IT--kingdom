import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Strict No-Price Policy Enforcement', () => {
  it('executes check:no-price script and verifies zero violations found', () => {
    const result = execSync('node scripts/check-no-price.mjs', {
      cwd: rootDir,
      encoding: 'utf-8',
    });

    assert.match(result, /No-price policy check passed/i);
    assert.doesNotMatch(result, /NO-PRICE POLICY VIOLATIONS DETECTED/i);
  });
});
