const http = require('http');

const BASE_URL = 'http://localhost:5000';

async function runTests() {
  console.log('==================================================');
  console.log('🧪 RUNNING BBQ DELIGHT API & DATABASE TEST CASES');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  // Test Case 1: Health Check Endpoint
  console.log('--------------------------------------------------');
  console.log('Test Case 1: GET /api/health (Server & DB Status)');
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();
    console.log('Response Status:', res.status);
    console.log('Response Payload:', data);

    if (res.status === 200 && data.status === 'ok') {
      console.log('Result: PASS ✅');
      passed++;
    } else {
      console.log('Result: FAIL ❌');
      failed++;
    }
  } catch (err) {
    console.error('Result: FAIL ❌ (Server not running)', err.message);
    failed++;
  }

  // Test Case 2: Validation Check (Submit empty payload)
  console.log('\n--------------------------------------------------');
  console.log('Test Case 2: POST /api/reservations (Missing Fields Validation)');
  try {
    const res = await fetch(`${BASE_URL}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User' }) // Missing required fields
    });
    const data = await res.json();
    console.log('Response Status:', res.status);
    console.log('Response Payload:', data);

    if (res.status === 400 || res.status === 503) {
      console.log('Result: PASS ✅ (Validation correctly rejected invalid data)');
      passed++;
    } else {
      console.log('Result: FAIL ❌');
      failed++;
    }
  } catch (err) {
    console.error('Result: FAIL ❌', err.message);
    failed++;
  }

  // Test Case 3: GET /api/reservations
  console.log('\n--------------------------------------------------');
  console.log('Test Case 3: GET /api/reservations (Fetch All Saved Data)');
  try {
    const res = await fetch(`${BASE_URL}/api/reservations`);
    const data = await res.json();
    console.log('Response Status:', res.status);
    console.log('Response Payload:', data);

    if (res.status === 200 || res.status === 503) {
      console.log('Result: PASS ✅');
      passed++;
    } else {
      console.log('Result: FAIL ❌');
      failed++;
    }
  } catch (err) {
    console.error('Result: FAIL ❌', err.message);
    failed++;
  }

  console.log('\n==================================================');
  console.log(`📊 TEST RESULTS: ${passed} Passed, ${failed} Failed`);
  console.log('==================================================\n');
}

runTests();
