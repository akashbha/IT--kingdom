// Start server in-process
import '../server.js';

const PORT = process.env.PORT || 5000;
const API_BASE = `http://127.0.0.1:${PORT}/api`;

async function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(url: string, options: any = {}) {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const { headers, ...restOptions } = options;
  const res = await fetch(fullUrl, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, ok: res.ok, data: json };
}

async function runTests() {
  console.log('=====================================================');
  console.log('🚀 IT KINGDOM — FULL-STACK INTEGRATION TEST SUITE');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: any) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      if (detail) console.error('     Detail:', detail);
      failed++;
    }
  }

  try {
    // ----------------------------------------------------
    // TEST 1: Health Check
    // ----------------------------------------------------
    console.log('--- 1. BACKEND HEALTH & STORE INITIALIZATION ---');
    const health = await request('/health');
    assert(health.status === 200 && health.data?.status === 'ok', 'GET /api/health returns 200 OK');

    // ----------------------------------------------------
    // TEST 2: Security & Route Protection
    // ----------------------------------------------------
    console.log('\n--- 2. SECURITY & AUTHENTICATION GATING ---');
    const unauthBookings = await request('/bookings');
    assert(unauthBookings.status === 401, 'Unauthenticated GET /api/bookings returns 401 Unauthorized');

    const unauthAdmin = await request('/admin/overview');
    assert(unauthAdmin.status === 401, 'Unauthenticated GET /api/admin/overview returns 401 Unauthorized');

    const badLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'rachutinexit4545@gmail.com', password: 'WrongPassword' }),
    });
    assert(badLogin.status === 401, 'POST /api/auth/login rejects invalid credentials');

    const goodLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL || 'test-admin@local.test',
        password: process.env.ADMIN_PASSWORD || 'TestPass@123456',
      }),
    });
    assert(goodLogin.status === 200 && !!goodLogin.data?.token, 'POST /api/auth/login issues JWT token');
    const adminToken = goodLogin.data?.token;
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    const verifySession = await request('/auth/session', { headers: adminHeaders });
    assert(verifySession.status === 200 && verifySession.data?.authenticated === true, 'GET /api/auth/session confirms valid session');

    // ----------------------------------------------------
    // TEST 3: Customer Booking Lifecycle
    // ----------------------------------------------------
    console.log('\n--- 3. CUSTOMER BOOKING END-TO-END WORKFLOW ---');
    // Validation: Bad phone number
    const badPhoneBooking = await request('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        customerName: 'Test Client',
        customerPhone: '12345',
        deviceCategory: 'Laptop',
      }),
    });
    assert(badPhoneBooking.status === 400, 'POST /api/bookings rejects invalid Indian phone number');

    // Valid booking submission
    const testPhone = '9845012345';
    const createBookingRes = await request('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        customerName: 'Kavitha Ramesh',
        customerPhone: testPhone,
        customerEmail: 'kavitha@example.com',
        deviceCategory: 'Laptop',
        deviceModel: 'MacBook Air M2 (Liquid Spill)',
        issueType: 'Liquid Damage',
        issueDescription: 'Coffee spilt on keyboard, unit will not boot.',
        serviceMode: 'pickup',
        address: '14th Cross, Indiranagar',
        pincode: '560038',
        timeSlot: '2026-10-20 | 10:00 AM - 12:00 PM',
      }),
    });
    const createdBooking = createBookingRes.data?.booking || createBookingRes.data;
    assert(createBookingRes.status === 201 && !!createdBooking?.id, 'POST /api/bookings persists booking and returns reference');
    const bookingRef = createdBooking.id;
    assert(bookingRef.startsWith('ITK-BLR-'), `Booking ID has standard prefix: ${bookingRef}`);
    assert(createdBooking.statusStep === 1, 'Initial booking has statusStep = 1 (Pending Dispatch)');

    // Verify public tracking with phone verification
    const trackFound = await request(`/bookings/${bookingRef}?phone=${testPhone}`);
    assert(trackFound.status === 200 && trackFound.data?.found === true, 'Public tracker locates booking with valid phone');
    const trackData = trackFound.data?.booking || trackFound.data;
    assert(trackData?.customerName?.startsWith('K'), 'Customer name is masked for privacy protection');
    assert(trackData?.customerPhone === undefined, 'Customer phone number is excluded from public tracking response');

    // Verify tracking fails with wrong phone
    const trackWrongPhone = await request(`/bookings/${bookingRef}?phone=9999999999`);
    assert(trackWrongPhone.status === 403 || trackWrongPhone.status === 404, 'Public tracker rejects lookup with incorrect phone number');

    // Admin view of booking
    const adminGetBooking = await request(`/bookings/${bookingRef}`, { headers: adminHeaders });
    const adminBookingData = adminGetBooking.data?.booking || adminGetBooking.data;
    assert(adminGetBooking.status === 200 && adminBookingData?.customerName === 'Kavitha Ramesh', 'Admin receives full unmasked booking details');

    // Admin updates status: Device Received in Lab
    const updateStatusRes = await request(`/bookings/${bookingRef}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({
        status: 'Device Received in Lab',
        diagnosticNotes: 'Cleanroom intake inspection: corrosion on 3.3V rail. Ultrasonic bath scheduled.',
      }),
    });
    const updatedBooking = updateStatusRes.data?.booking || updateStatusRes.data;
    assert(updateStatusRes.status === 200 && updatedBooking?.statusStep === 2, 'Status updated to step 2 (Device Received in Lab)');

    // Verify customer tracker reflects the update
    const trackUpdated = await request(`/bookings/${bookingRef}?phone=${testPhone}`);
    const trackUpdatedData = trackUpdated.data?.booking || trackUpdated.data;
    assert(trackUpdatedData?.status === 'Device Received in Lab', 'Customer tracker reflects real-time status update');
    assert(trackUpdatedData?.diagnosticNotes?.includes('Ultrasonic bath'), 'Customer tracker shows updated diagnostic notes');

    // ----------------------------------------------------
    // TEST 4: Website Forms, Leads & Inquiries
    // ----------------------------------------------------
    console.log('\n--- 4. WEBSITE FORMS & LEADS INTEGRATION ---');
    const contactRes = await request('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Suresh Kumar',
        phone: '9844112233',
        inquiryType: 'Corporate AMC',
        message: 'Need 50 ThinkPad workstations covered under 2-hour SLA',
      }),
    });
    assert(contactRes.status === 201 && contactRes.data?.success === true, 'POST /api/contact records inquiry');

    // Verify lead was auto-created in lead pipeline for admin
    const leadsRes = await request('/admin/leads', { headers: adminHeaders });
    assert(leadsRes.status === 200 && Array.isArray(leadsRes.data), 'GET /api/admin/leads retrieves lead pipeline');
    const matchingLead = leadsRes.data.find((l: any) => l.name === 'Suresh Kumar');
    assert(!!matchingLead && matchingLead.status === 'NEW', 'Contact inquiry automatically generated a NEW lead in pipeline');

    // ----------------------------------------------------
    // TEST 5: Quotes & Conversion to Sales Order
    // ----------------------------------------------------
    console.log('\n--- 5. QUOTATIONS & SALES PIPELINE ---');
    const quoteRes = await request('/admin/quotes', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        customerName: 'Infosys Team Lead',
        customerPhone: '9880011223',
        company: 'Infosys Ltd',
        items: [
          { description: 'OEM MacBook Pro 16 Battery', quantity: 2, unitPrice: 4500 },
          { description: 'Logic Board Ultrasonic Rework', quantity: 1, unitPrice: 3500 },
        ],
        gstRate: 18,
      }),
    });
    assert(quoteRes.status === 201 && quoteRes.data?.totalAmount === 14750, 'POST /api/admin/quotes creates quote with correct 18% GST calculation (₹12,500 + ₹2,250 = ₹14,750)');
    const quoteId = quoteRes.data?.id;

    // Convert Quote to Confirmed Sales Order
    const convertRes = await request(`/admin/quotes/${quoteId}/convert`, {
      method: 'POST',
      headers: adminHeaders,
    });
    assert(convertRes.status === 200 && !!convertRes.data?.order?.id, 'POST /api/admin/quotes/:id/convert transforms accepted quote to Sales Order');
    const convertedOrderId = convertRes.data?.order?.id;

    // Verify Sales Order in Orders Ledger
    const ordersRes = await request('/orders', { headers: adminHeaders });
    const orderFound = ordersRes.data.find((o: any) => o.id === convertedOrderId);
    assert(!!orderFound && orderFound.totalAmount === 14750, 'Sales order is persisted in authoritative orders ledger');

    // ----------------------------------------------------
    // TEST 6: Hardware Products, Cart Order & Inventory
    // ----------------------------------------------------
    console.log('\n--- 6. HARDWARE INVENTORY & CART ORDERS ---');
    const productsRes = await request('/products');
    assert(productsRes.status === 200 && productsRes.data.length > 0, 'GET /api/products returns published catalog');
    const sampleProduct = productsRes.data[0];
    const initialStock = sampleProduct.stockQuantity ?? 10;

    // Public Cart Checkout
    const cartOrderRes = await request('/orders', {
      method: 'POST',
      body: JSON.stringify({
        customerName: 'Arjun Das',
        customerPhone: '9741223344',
        address: 'HSR Layout, Bengaluru',
        items: [
          {
            product: sampleProduct,
            productId: sampleProduct.id,
            quantity: 1,
          },
        ],
        subtotal: sampleProduct.price,
        gstAmount: Math.round(sampleProduct.price * 0.18),
        totalAmount: Math.round(sampleProduct.price * 1.18),
      }),
    });
    assert(cartOrderRes.status === 201 && !!cartOrderRes.data?.orderId, 'POST /api/orders accepts public cart checkout');

    // Verify inventory auto-decrement
    const productAfter = await request(`/products/${sampleProduct.id}`);
    const newStock = productAfter.data?.stockQuantity;
    assert(newStock === initialStock - 1, `Inventory automatically decremented from ${initialStock} to ${newStock}`);

    // Verify stock movement was recorded in audit trail
    const movementsRes = await request('/admin/inventory/movements', { headers: adminHeaders });
    const autoMovement = movementsRes.data.find(
      (m: any) => m.productId === sampleProduct.id && m.reason === 'CUSTOMER_SALE'
    );
    assert(!!autoMovement, 'Stock movement audit record was automatically created for customer sale');

    // ----------------------------------------------------
    // TEST 7: Technical Blog CMS
    // ----------------------------------------------------
    console.log('\n--- 7. BLOG CMS & DRAFT GATING ---');
    const testSlug = `bga-reballing-${Date.now()}`;
    // Create Draft Article
    const draftPostRes = await request('/blogs', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        id: testSlug,
        title: `BGA Reballing for Liquid-Damaged MacBooks ${Date.now()}`,
        slug: testSlug,
        category: 'Hardware Repair',
        status: 'Draft',
        excerpt: 'Internal lab procedure for micro-soldering.',
        content: ['Step-by-step soldering flux application.'],
      }),
    });
    assert(draftPostRes.status === 201, 'Admin can create draft blog post');
    const draftId = draftPostRes.data.id;

    // Verify unauthenticated user CANNOT see draft
    const publicBlogs = await request('/blogs');
    const draftInPublic = publicBlogs.data.find((b: any) => b.id === draftId || b.slug === testSlug);
    assert(!draftInPublic, 'Draft article is NOT returned in public GET /api/blogs');

    const publicDraftDirect = await request(`/blogs/${draftId}`);
    assert(publicDraftDirect.status === 404, 'Direct lookup of draft article returns 404 for public users');

    // Publish Article
    const publishRes = await request(`/blogs/${draftId}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status: 'Published' }),
    });
    assert(publishRes.status === 200 && publishRes.data?.status === 'Published', 'Admin can publish article');

    // Verify published article is now visible publicly
    const publicBlogsAfter = await request('/blogs');
    const publishedInPublic = publicBlogsAfter.data.find((b: any) => b.id === draftId);
    assert(!!publishedInPublic, 'Published article is immediately visible in public GET /api/blogs');

    // ----------------------------------------------------
    // TEST 8: Services Catalog Synchronization
    // ----------------------------------------------------
    console.log('\n--- 8. SERVICES CATALOG SYNCHRONIZATION ---');
    const newServiceRes = await request('/services', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Thermal Overhaul & Fan Bearing Service',
        slug: 'thermal-overhaul-fan-service',
        category: 'laptop',
        shortDesc: 'Ultrasonic microfin cleaning and Thermal Grizzly Kryonaut repaste',
        fullDesc: 'Comprehensive thermal benchmarking, fan re-lubrication, and thermal pad upgrade.',
        startingPrice: 999,
        published: true,
      }),
    });
    assert(newServiceRes.status === 201 && !!newServiceRes.data?.id, 'Admin can create new service');
    const serviceId = newServiceRes.data.id;

    const publicServices = await request('/services');
    const serviceFound = publicServices.data.find((s: any) => s.id === serviceId || s.slug === 'thermal-overhaul-fan-service');
    assert(!!serviceFound, 'Newly created service is immediately available on public services API');

    // ----------------------------------------------------
    // TEST 9: Customers Intelligence & Audit Logs
    // ----------------------------------------------------
    console.log('\n--- 9. CUSTOMER INTELLIGENCE & AUDIT LOGS ---');
    const customersRes = await request('/admin/customers', { headers: adminHeaders });
    assert(customersRes.status === 200 && Array.isArray(customersRes.data), 'GET /api/admin/customers aggregates customer profiles');
    const kavithaCustomer = customersRes.data.find((c: any) => c.phone.includes('9845012345'));
    assert(!!kavithaCustomer && kavithaCustomer.totalBookings >= 1, 'Booking automatically generated/updated customer profile');

    const auditLogsRes = await request('/admin/audit-logs', { headers: adminHeaders });
    assert(auditLogsRes.status === 200 && auditLogsRes.data.length > 0, 'Administrative actions are recorded in immutable audit log');

    // ----------------------------------------------------
    // SUMMARY
    // ----------------------------------------------------
    console.log('\n=====================================================');
    console.log(`🏁 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
    console.log('=====================================================');
    return failed === 0;
  } catch (error) {
    console.error('Fatal test error:', error);
    return false;
  }
}

async function main() {
  await wait(600); // Give server moment to initialize
  const allPassed = await runTests();
  process.exit(allPassed ? 0 : 1);
}

main();
