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

  describe('Admin Password Change (POST /api/admin/auth/change-password)', () => {
    let adminToken = '';

    before(async () => {
      // Obtain valid admin token via login
      const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'itkingdom.support.in@gmail.com',
          password: 'AdminAdmin@12345',
        }),
      });
      const data = await res.json();
      adminToken = data.token;
    });

    it('rejects unauthenticated password change request with 401', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPassword: 'BrandNewPassword@2026',
          confirmPassword: 'BrandNewPassword@2026',
        }),
      });

      assert.equal(res.status, 401);
    });

    it('rejects new password shorter than 8 characters with 400', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'AdminAdmin@12345',
          newPassword: 'short',
          confirmPassword: 'short',
        }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.error, 'invalid_new_password');
    });

    it('rejects password mismatch between new and confirm with 400', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'AdminAdmin@12345',
          newPassword: 'SecurePassword@2026',
          confirmPassword: 'DifferentPassword@2026',
        }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.error, 'password_mismatch');
    });

    it('rejects incorrect current password with 401', async () => {
      const res = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'WrongCurrentPassword@999',
          newPassword: 'SecurePassword@2026',
          confirmPassword: 'SecurePassword@2026',
        }),
      });

      assert.equal(res.status, 401);
      const data = await res.json();
      assert.equal(data.error, 'incorrect_current_password');
    });

    it('successfully changes admin password and permits login with new password', async () => {
      const changeRes = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'AdminAdmin@12345',
          newPassword: 'UpdatedAdminPass@2026',
          confirmPassword: 'UpdatedAdminPass@2026',
        }),
      });

      assert.equal(changeRes.status, 200);
      const changeData = await changeRes.json();
      assert.equal(changeData.success, true);

      // Verify immediate login with the new password
      const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'itkingdom.support.in@gmail.com',
          password: 'UpdatedAdminPass@2026',
        }),
      });

      assert.equal(loginRes.status, 200);
      const loginData = await loginRes.json();
      assert.equal(loginData.success, true);
      assert.ok(loginData.token);

      // Revert password back to AdminAdmin@12345 so test environment stays clean
      const revertRes = await fetch(`${baseUrl}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginData.token}`,
        },
        body: JSON.stringify({
          currentPassword: 'UpdatedAdminPass@2026',
          newPassword: 'AdminAdmin@12345',
          confirmPassword: 'AdminAdmin@12345',
        }),
      });
      assert.equal(revertRes.status, 200);
    });
  });
});
