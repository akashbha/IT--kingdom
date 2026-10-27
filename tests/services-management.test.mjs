import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jsonwebtoken from 'jsonwebtoken';
import app from '../server/app.js';
import { catalogService } from '../server/services/catalogService.js';
import { memoryStore } from '../server/db.js';
import { JWT_SECRET } from '../server/middleware/auth.js';

describe('DYNAMIC SERVICE MANAGEMENT MODULE ACCEPTANCE SUITE', () => {
  let server;
  let baseUrl;
  let adminJwt;
  let testServiceId;
  const testSlug = 'custom-gpu-reballing-service';

  before(async () => {
    adminJwt = jsonwebtoken.sign(
      { email: 'itkingdom.support.in@gmail.com', role: 'superadmin', name: 'IT Kingdom SuperAdmin' },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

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
    // Clean up test service if left over
    if (testServiceId) {
      catalogService.deleteService(testServiceId, { archive: false });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  // 1. Unauthorized mutations are strictly rejected
  it('1. Security: Public/unauthorized users cannot create or modify service records', async () => {
    const res = await fetch(`${baseUrl}/api/admin/catalog/service`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hacker Injected Service' }),
    });
    assert.equal(res.status, 401, 'Must reject unauthenticated request with 401');

    const patchRes = await fetch(`${baseUrl}/api/admin/catalog/service/SRV-001/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Draft' }),
    });
    assert.equal(patchRes.status, 401, 'Must reject unauthenticated PATCH with 401');

    const deleteRes = await fetch(`${baseUrl}/api/admin/catalog/service/SRV-001`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 401, 'Must reject unauthenticated DELETE with 401');
  });

  // 2. Admin creates a service with validation and ID stability
  it('2. Admin creates a new service with complete metadata and receives a stable ID', async () => {
    const newServicePayload = {
      name: 'Custom GPU Chip BGA Reballing',
      slug: testSlug,
      category: 'Motherboard & Chip-Level',
      short: 'Precision BGA rework and chip reballing for dedicated mobile GPUs and logic processors.',
      long: 'Specialized lead-free micro-soldering station with automated temperature profiling curves.',
      icon: 'memory',
      image: '/assets/services/motherboard-repair.webp',
      alt: 'Cleanroom engineer performing GPU reballing on logic board',
      badge: 'Advanced Lab Rework',
      status: 'Published',
      featuredOnHome: true,
      order: 15,
      whatWeFix: ['GPU artifacting', 'No display on dedicated GPU', 'Thermal solder degradation'],
    };

    const res = await fetch(`${baseUrl}/api/admin/catalog/service`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify(newServicePayload),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(body.service);
    assert.ok(body.service.id.startsWith('SRV-'), 'Must assign stable SRV-XXX ID');
    testServiceId = body.service.id;

    assert.equal(body.service.name, 'Custom GPU Chip BGA Reballing');
    assert.equal(body.service.slug, testSlug);
    assert.equal(body.service.status, 'Published');
    assert.equal(body.service.featuredOnHome, true);
    assert.equal(body.service.order, 15);
  });

  // 3. The service persists in memoryStore and catalogService
  it('3. The service persists in authoritative memoryStore and catalogService', async () => {
    const memoryItem = memoryStore.services.get(testServiceId);
    assert.ok(memoryItem, 'Must be indexed in memoryStore by ID');
    assert.equal(memoryItem.name, 'Custom GPU Chip BGA Reballing');

    const bySlug = catalogService.getServiceBySlugOrId(testSlug);
    assert.ok(bySlug, 'Must be retrievable by slug');
    assert.equal(bySlug.id, testServiceId);
  });

  // 4. The published service appears in the public directory
  it('4. The published service appears in the public services directory (GET /api/services)', async () => {
    const res = await fetch(`${baseUrl}/api/services`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);

    const found = data.services.find((s) => s.id === testServiceId || s.slug === testSlug);
    assert.ok(found, 'New published service must appear in /api/services');
    assert.equal(found.title, 'Custom GPU Chip BGA Reballing');
    assert.equal(found.category, 'Motherboard & Chip-Level');
  });

  // 5. The published service appears on the homepage when featured
  it('5. The published service appears on the homepage when featured (GET /api/services?featured=true)', async () => {
    const res = await fetch(`${baseUrl}/api/services?featured=true`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);

    const found = data.services.find((s) => s.id === testServiceId);
    assert.ok(found, 'Featured service must appear in homepage featured list');
  });

  // 6. Editing the service updates public displays
  it('6. Editing the service updates its name, image, and description without altering ID', async () => {
    const updatePayload = {
      id: testServiceId,
      name: 'Advanced GPU Reballing & VRAM Upgrade',
      slug: testSlug,
      category: 'Motherboard & Chip-Level',
      short: 'Updated summary description for high-performance GPUs.',
      image: '/assets/services/motherboard-repair.webp',
      badge: '90-Day Warranty',
      status: 'Published',
      featuredOnHome: true,
      order: 15,
    };

    const res = await fetch(`${baseUrl}/api/admin/catalog/service`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify(updatePayload),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.service.id, testServiceId, 'ID must remain stable');
    assert.equal(body.service.name, 'Advanced GPU Reballing & VRAM Upgrade');

    // Verify public endpoint reflects update immediately
    const pubRes = await fetch(`${baseUrl}/api/services/${testSlug}`);
    assert.equal(pubRes.status, 200);
    const pubData = await pubRes.json();
    assert.equal(pubData.service.name, 'Advanced GPU Reballing & VRAM Upgrade');
    assert.equal(pubData.service.short, 'Updated summary description for high-performance GPUs.');
  });

  // 7. Homepage visibility can be toggled independently of publication status
  it('7. Homepage visibility can be toggled independently without unpublishing from directory', async () => {
    const toggleRes = await fetch(`${baseUrl}/api/admin/catalog/service/${testServiceId}/featured`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify({ featured: false }),
    });

    assert.equal(toggleRes.status, 200);
    const toggleBody = await toggleRes.json();
    assert.equal(toggleBody.service.featuredOnHome, false);

    // Verify removed from homepage featured list
    const homeRes = await fetch(`${baseUrl}/api/services?featured=true`);
    const homeData = await homeRes.json();
    const onHome = homeData.services.some((s) => s.id === testServiceId);
    assert.equal(onHome, false, 'Must not appear in homepage featured list when featuredOnHome is false');

    // Verify STILL present in the full directory
    const dirRes = await fetch(`${baseUrl}/api/services`);
    const dirData = await dirRes.json();
    const inDir = dirData.services.some((s) => s.id === testServiceId);
    assert.equal(inDir, true, 'Must still appear in full directory');
  });

  // 8. Unpublishing removes it from public listings
  it('8. Unpublishing (Draft status) removes it from all public listings', async () => {
    const patchRes = await fetch(`${baseUrl}/api/admin/catalog/service/${testServiceId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify({ status: 'Draft' }),
    });

    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.service.status, 'Draft');

    // Public list must not contain draft service
    const pubRes = await fetch(`${baseUrl}/api/services`);
    const pubData = await pubRes.json();
    const found = pubData.services.some((s) => s.id === testServiceId);
    assert.equal(found, false, 'Draft service must not appear in public listings');

    // Public detail page must return 404 for draft service
    const detailRes = await fetch(`${baseUrl}/api/services/${testSlug}`);
    assert.equal(detailRes.status, 404, 'Public detail page must return 404 for draft');
  });

  // 9. Re-publishing restores visibility
  it('9. Re-publishing restores visibility on public endpoints', async () => {
    const patchRes = await fetch(`${baseUrl}/api/admin/catalog/service/${testServiceId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify({ status: 'Published' }),
    });

    assert.equal(patchRes.status, 200);
    const pubRes = await fetch(`${baseUrl}/api/services`);
    const pubData = await pubRes.json();
    const found = pubData.services.some((s) => s.id === testServiceId);
    assert.equal(found, true, 'Re-published service must reappear in public listings');
  });

  // 10. Reordering persists display order
  it('10. Bulk reordering persists display order and public sorting', async () => {
    const reorderPayload = {
      services: [
        { id: testServiceId, order: 1 },
        { id: 'SRV-001', order: 2 },
      ],
    };

    const reorderRes = await fetch(`${baseUrl}/api/admin/catalog/services/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminJwt}`,
      },
      body: JSON.stringify(reorderPayload),
    });

    assert.equal(reorderRes.status, 200);
    const reorderData = await reorderRes.json();
    assert.equal(reorderData.success, true);

    const updated = catalogService.getServiceBySlugOrId(testServiceId);
    assert.equal(updated.order, 1, 'Display order must be updated to 1');
  });

  // 11. Soft Archive removes from public display while preserving record
  it('11. Soft archive removes service from public listings while retaining historical record', async () => {
    const archiveRes = await fetch(`${baseUrl}/api/admin/catalog/service/${testServiceId}?archive=true`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${adminJwt}`,
      },
    });

    assert.equal(archiveRes.status, 200);
    const archiveBody = await archiveRes.json();
    assert.equal(archiveBody.success, true);
    assert.equal(archiveBody.action, 'archived');

    // Not visible publicly
    const pubRes = await fetch(`${baseUrl}/api/services`);
    const pubData = await pubRes.json();
    assert.equal(pubData.services.some((s) => s.id === testServiceId), false);

    // But still present in admin catalog for audit & historical reference
    const adminCatalogRes = await fetch(`${baseUrl}/api/admin/catalog/all`, {
      headers: { Authorization: `Bearer ${adminJwt}` },
    });
    const adminCatalog = await adminCatalogRes.json();
    const inAdmin = adminCatalog.services.find((s) => s.id === testServiceId);
    assert.ok(inAdmin, 'Archived service must remain in admin catalog');
    assert.equal(inAdmin.status, 'Archived');
  });

  // 12. Permanent deletion removes record
  it('12. Permanent delete physically removes service from catalog', async () => {
    const deleteRes = await fetch(`${baseUrl}/api/admin/catalog/service/${testServiceId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${adminJwt}`,
      },
    });

    assert.equal(deleteRes.status, 200);
    const deleteBody = await deleteRes.json();
    assert.equal(deleteBody.success, true);
    assert.equal(deleteBody.action, 'deleted');

    const check = catalogService.getServiceBySlugOrId(testServiceId);
    assert.equal(check, null, 'Deleted service must not exist in catalog');
    testServiceId = null; // Mark cleaned up
  });

  // 13. Service records survive reload / rehydration
  it('13. Service records survive catalog reload / rehydration from disk', async () => {
    catalogService.loadFromDisk();
    const s1 = catalogService.getServiceBySlugOrId('SRV-001');
    assert.ok(s1, 'SRV-001 must survive rehydration');
    assert.equal(s1.slug, 'laptop-screen-repair');
  });

  // 14. Existing base services remain intact
  it('14. Regression: Base services SRV-001, SRV-002, SRV-003 remain active and intact', async () => {
    const s1 = catalogService.getServiceBySlugOrId('SRV-001');
    const s2 = catalogService.getServiceBySlugOrId('SRV-002');
    const s3 = catalogService.getServiceBySlugOrId('SRV-003');

    assert.ok(s1, 'SRV-001 must exist');
    assert.ok(s2, 'SRV-002 must exist');
    assert.ok(s3, 'SRV-003 must exist');

    assert.equal(s1.active, true);
    assert.equal(s2.active, true);
    assert.equal(s3.active, true);
  });
});
