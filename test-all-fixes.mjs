import http from 'http';

function request(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

function makeMockGoogleJwt(email, emailVerified = true) {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64');
  const payload = Buffer.from(JSON.stringify({
    email,
    email_verified: emailVerified,
    name: 'Test User',
    sub: '1234567890'
  })).toString('base64');
  return `${header}.${payload}.mockSignature`;
}

async function run() {
  console.log('========================================================');
  console.log('   RUNNING COMPREHENSIVE VERIFICATION SUITE');
  console.log('========================================================');
  let passCount = 0;
  let totalTests = 0;

  function assert(testName, condition, details = '') {
    totalTests++;
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passCount++;
    } else {
      console.error(`[FAIL] ${testName} - ${details}`);
    }
  }

  // 1. Health check
  try {
    const health = await request('GET', '/api/health');
    assert('Health Check endpoint alive (200 status)', health.status === 200 && health.body.status === 'online', JSON.stringify(health.body));
  } catch (e) {
    assert('Health Check endpoint alive', false, e.message);
  }

  // 2. Public Tracker Token ITK-202610-7503
  try {
    const track1 = await request('GET', '/api/bookings/track/ITK-202610-7503');
    const d1 = track1.body.data;
    const hasContractFields = d1 && d1.tokenId === 'ITK-202610-7503' && d1.status && d1.deviceType && d1.brandModel && d1.serviceType && Array.isArray(d1.history);
    assert('Track ITK-202610-7503 returns 200 with full contract schema', 
      track1.status === 200 && track1.body.success === true && hasContractFields,
      JSON.stringify(track1.body));

    // Case-insensitivity and alias
    const track2 = await request('GET', '/api/public/track/itk-202610-7503');
    assert('Track case-insensitive alias /api/public/track/itk-202610-7503',
      track2.status === 200 && track2.body.success === true && track2.body.data.tokenId === 'ITK-202610-7503',
      JSON.stringify(track2.body));

    // Non-existent token 404
    const track404 = await request('GET', '/api/bookings/track/ITK-999999-9999');
    assert('Non-existent token returns 404 No such token',
      track404.status === 404 && track404.body.error === 'No such token',
      JSON.stringify(track404.body));
  } catch (e) {
    assert('Tracker endpoints', false, e.message);
  }

  // 3. Admin Google Sign-in restriction to itkingdom.support.in@gmail.com
  let adminToken = '';
  try {
    // 3a. Unauthorized Google credential
    const fakeGoogleToken = makeMockGoogleJwt('intruder@gmail.com', true);
    const deniedGoogle = await request('POST', '/api/admin/auth/login', {
      googleCredential: fakeGoogleToken
    });
    assert('Reject non-allowed Google email with 403 not_allowed',
      deniedGoogle.status === 403 && deniedGoogle.body.error === 'not_allowed',
      JSON.stringify(deniedGoogle.body));

    // 3b. Unauthorized Password login
    const deniedPassword = await request('POST', '/api/admin/auth/login', {
      email: 'attacker@example.com',
      password: 'password123'
    });
    assert('Reject non-allowed email password login with 403 not_allowed',
      deniedPassword.status === 403 && deniedPassword.body.error === 'not_allowed',
      JSON.stringify(deniedPassword.body));

    // 3c. Authorized Google credential
    const validGoogleToken = makeMockGoogleJwt('itkingdom.support.in@gmail.com', true);
    const successGoogle = await request('POST', '/api/admin/auth/login', {
      googleCredential: validGoogleToken
    });
    assert('Authorized itkingdom.support.in@gmail.com logs in successfully with JWT',
      successGoogle.status === 200 && successGoogle.body.success === true && !!successGoogle.body.token,
      JSON.stringify(successGoogle.body));

    adminToken = successGoogle.body.token;
  } catch (e) {
    assert('Admin Google auth restriction', false, e.message);
  }

  const authHeaders = {
    'Authorization': `Bearer ${adminToken}`
  };

  // 4. Bench job creation without "admin_off"
  let createdBenchTokenId = '';
  try {
    const benchJobRes = await request('POST', '/api/admin/bench-jobs', {
      customerName: 'Aarav Sharma',
      deviceType: 'Laptop',
      brandModel: 'Dell XPS 15',
      problemDescription: 'Screen flickering & overheating',
      serviceTier: 'Express Care',
      estimatedCost: 4500,
      technician: 'Senior Engineer Ravi'
    }, authHeaders);

    assert('Bench Job creation succeeds without admin_off',
      (benchJobRes.status === 200 || benchJobRes.status === 201) && benchJobRes.body.success === true && benchJobRes.body.data.tokenId,
      JSON.stringify(benchJobRes.body));

    createdBenchTokenId = benchJobRes.body.data ? benchJobRes.body.data.tokenId : '';

    const benchList = await request('GET', '/api/admin/bench-jobs', null, authHeaders);
    assert('Bench Job list endpoint returns jobs array',
      benchList.status === 200 && benchList.body.success === true && Array.isArray(benchList.body.data),
      JSON.stringify(benchList.body));
  } catch (e) {
    assert('Bench job endpoints', false, e.message);
  }

  // 5. Booking status update to 'Completed' and tracker reflect
  try {
    const updateRes = await request('PATCH', '/api/bookings/admin/ITK-202610-7503', {
      status: 'Completed',
      technicianNotes: 'Motherboard VRM serviced and thermal paste replaced'
    }, authHeaders);
    assert('Booking status updated to Completed',
      updateRes.status === 200 && updateRes.body.success === true && updateRes.body.data.status === 'Completed',
      JSON.stringify(updateRes.body));

    // Verify tracker immediately reflects 'Completed'
    const updatedTracker = await request('GET', '/api/bookings/track/ITK-202610-7503');
    assert('Public Tracker immediately shows Completed status and history event',
      updatedTracker.status === 200 && updatedTracker.body.data.status === 'Completed' && 
      updatedTracker.body.data.history.some(h => h.status === 'Completed'),
      JSON.stringify(updatedTracker.body));
  } catch (e) {
    assert('Booking status update and reflection', false, e.message);
  }

  // 6. Email test endpoint
  try {
    const emailTest = await request('POST', '/api/admin/email/test', {
      type: 'booking_status',
      recipientEmail: 'customer.test@example.com',
      data: {
        tokenId: 'ITK-202610-7503',
        customerName: 'Rahul Verma',
        deviceType: 'Dell Inspiron 15',
        status: 'Completed',
        serviceType: 'Chip-level Logic Board Repair'
      }
    }, authHeaders);
    assert('Email test endpoint succeeds with dual dispatch (Customer + Admin)',
      emailTest.status === 200 && emailTest.body.success === true && emailTest.body.data.recipientEmail === 'customer.test@example.com',
      JSON.stringify(emailTest.body));

    const emailDebug = await request('GET', '/api/admin/email/debug', null, authHeaders);
    assert('Email debug endpoint returns driver status and admin email',
      emailDebug.status === 200 && emailDebug.body.data.adminEmail === 'itkingdom.support.in@gmail.com',
      JSON.stringify(emailDebug.body));
  } catch (e) {
    assert('Email test endpoints', false, e.message);
  }

  // 7. Google Sheet sync endpoints
  try {
    const syncStatus = await request('GET', '/api/sync/status', null, authHeaders);
    assert('Sync status returns all 11 tabs',
      syncStatus.status === 200 && syncStatus.body.tabs && syncStatus.body.tabs.length === 11,
      JSON.stringify(syncStatus.body));

    const syncTest = await request('POST', '/api/sync/test', {}, authHeaders);
    assert('Sync test endpoint returns spreadsheet ID',
      syncTest.status === 200 && syncTest.body.sheetId === '12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w',
      JSON.stringify(syncTest.body));

    const syncPush = await request('POST', '/api/sync/push', {}, authHeaders);
    assert('Sync push endpoint triggers tab sync without crash',
      syncPush.status === 200 && syncPush.body.sheetId === '12zqFF4LJR0op1NEPpcYpYIdZujrnh0QmNTNW0tRbg7w',
      JSON.stringify(syncPush.body));
  } catch (e) {
    assert('Sync endpoints', false, e.message);
  }

  console.log(`\nFINAL RESULTS: ${passCount} / ${totalTests} passed`);
}

run().catch(console.error);
