import { prisma } from 'db';

const BASE_URL = 'http://127.0.0.1:3001';

async function testApi() {
  console.log('--- STARTING API TESTS ---');

  // Test 1: Queue Status
  try {
    const res = await fetch(`${BASE_URL}/api/queue/status`);
    const data = await res.json();
    console.log('[GET /api/queue/status] SUCCESS:', data);
  } catch (err) {
    console.error('[GET /api/queue/status] FAILED:', err);
  }

  // Test 2: Invalid Find Contact
  try {
    const res = await fetch(`${BASE_URL}/api/startups/invalid-id/find-contact`, { method: 'POST' });
    const data = await res.json();
    console.log('[POST /api/startups/invalid-id/find-contact] SUCCESS (expected 404):', res.status, data);
  } catch (err) {
    console.error('[POST /api/startups/invalid-id/find-contact] FAILED:', err);
  }

  // Test 3: Valid Find Contact
  try {
    const startup = await prisma.startup.findFirst({ include: { Contact: true } });
    if (startup) {
      const res = await fetch(`${BASE_URL}/api/startups/${startup.id}/find-contact`, { method: 'POST' });
      const data = await res.json();
      console.log(`[POST /api/startups/${startup.id}/find-contact] SUCCESS:`, res.status, data);
    } else {
      console.log('No startups in DB to test valid find-contact.');
    }
  } catch (err) {
    console.error('[POST /api/startups/valid-id/find-contact] FAILED:', err);
  }

  // Test 4: Run Pipeline
  try {
    const res = await fetch(`${BASE_URL}/api/run-pipeline`, { method: 'POST' });
    const data = await res.json();
    console.log('[POST /api/run-pipeline] SUCCESS:', res.status, data);
  } catch (err) {
    console.error('[POST /api/run-pipeline] FAILED:', err);
  }

  console.log('--- API TESTS COMPLETE ---');
  process.exit(0);
}

testApi();
