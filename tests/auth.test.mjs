import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server/app.js';

describe('Admin Authentication & Email Enforcement Tests', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  describe('Manual Password Authentication', () => {
    it('accepts correct email (itkingdom.support.in@gmail.com) and correct password (ITKingdom@2026)', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'itkingdom.support.in@gmail.com',
          password: 'ITKingdom@2026',
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.ok(data.token);
      assert.equal(data.user.email, 'itkingdom.support.in@gmail.com');
    });

    it('accepts correct email (itkingdom.support.in@gmail.com) and admin password (AdminAdmin@12345)', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'itkingdom.support.in@gmail.com',
          password: 'AdminAdmin@12345',
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.ok(data.token);
      assert.equal(data.user.email, 'itkingdom.support.in@gmail.com');
      assert.equal(data.user.role, 'superadmin');
    });

    it('rejects wrong email with 403 and error "wrong_email"', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'random.user@gmail.com',
          password: 'ITKingdom@2026',
        }),
      });

      assert.equal(res.status, 403);
      const data = await res.json();
      assert.equal(data.success, false);
      assert.equal(data.error, 'wrong_email');
      assert.match(data.message, /wrong email/i);
    });

    it('rejects correct email with incorrect password with 401 and error "invalid_password"', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'itkingdom.support.in@gmail.com',
          password: 'WrongPassword123!',
        }),
      });

      assert.equal(res.status, 401);
      const data = await res.json();
      assert.equal(data.success, false);
      assert.equal(data.error, 'invalid_password');
    });
  });

  describe('Google Sign-In Token Allowlist & Verification', () => {
    it('rejects unauthorized Google email with 403 and error "not_allowed"', async () => {
      // Craft a mock Google ID-Token format (header.payload.signature)
      const mockPayload = {
        iss: 'https://accounts.google.com',
        email: 'otheruser@gmail.com',
        email_verified: true,
        name: 'Other User',
        aud: '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com',
      };
      const token = `eyJhbGciOiJSUzI1NiJ9.${Buffer.from(JSON.stringify(mockPayload)).toString('base64url')}.mockSignature`;

      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleCredential: token,
        }),
      });

      assert.equal(res.status, 403);
      const data = await res.json();
      assert.equal(data.success, false);
      assert.equal(data.error, 'not_allowed');
      assert.match(data.message, /not authorised/i);
    });

    it('accepts authorized Google email (itkingdom.support.in@gmail.com)', async () => {
      const mockPayload = {
        iss: 'https://accounts.google.com',
        email: 'itkingdom.support.in@gmail.com',
        email_verified: true,
        name: 'IT Kingdom Support',
        aud: '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com',
      };
      const token = `eyJhbGciOiJSUzI1NiJ9.${Buffer.from(JSON.stringify(mockPayload)).toString('base64url')}.mockSignature`;

      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleCredential: token,
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.ok(data.token);
      assert.equal(data.user.email, 'itkingdom.support.in@gmail.com');
      assert.equal(data.user.role, 'superadmin');
    });
  });
});
