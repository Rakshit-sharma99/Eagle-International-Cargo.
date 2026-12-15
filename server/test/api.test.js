// End-to-end API tests using a MOCK carrier registered only inside this test.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { carriers } from '../src/integrations/carriers.js';
import { CarrierError } from '../src/integrations/CarrierError.js';
import { parseM5cHtml } from '../src/integrations/m5c/parse.js';
import { clearMemoryCache } from '../src/services/cacheStore.js';

const fixture = readFileSync(new URL('./fixtures/m5c-result.html', import.meta.url), 'utf8');
let behaviour = 'ok';
let calls = 0;
carriers.push({
  id: 'mock',
  name: 'Mock Carrier',
  website: 'https://example.com',
  mode: 'live',
  trackingPage: () => 'https://example.com/track',
  track: async (awb) => {
    calls += 1;
    if (behaviour === 'down') throw new CarrierError('TIMEOUT', 'mock timeout');
    if (behaviour === 'missing') return parseM5cHtml('<html><body>No record found</body></html>', awb);
    return parseM5cHtml(fixture, awb);
  },
});

let server;
let base;
before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());
beforeEach(() => {
  behaviour = 'ok';
  calls = 0;
  clearMemoryCache();
});

const post = (body) =>
  fetch(`${base}/tracking/track`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('health and carriers', async () => {
  const h = await (await fetch(`${base}/health`)).json();
  assert.equal(h.data.status, 'ok');
  const c = await (await fetch(`${base}/carriers`)).json();
  assert.ok(c.data.some((x) => x.id === 'm5c' && x.mode === 'live'));
  assert.ok(c.data.every((x) => !('track' in x) && !('trackingPage' in x)));
});

test('rejects invalid numbers and injection attempts', async () => {
  for (const trackingNumber of ['ab', 'abc$%^1', { $gt: '' }, ['1234'], null]) {
    const res = await post({ trackingNumber, carrier: 'mock' });
    assert.equal(res.status, 400, JSON.stringify(trackingNumber));
  }
  const res = await post({ trackingNumber: 'TEST12345', carrier: { $ne: null } });
  assert.equal(res.status, 400);
});

test('rejects unknown carriers', async () => {
  const res = await post({ trackingNumber: 'TEST12345', carrier: 'nope' });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, 'UNKNOWN_CARRIER');
});

test('returns a normalized, privacy-protected result and caches it', async () => {
  const res = await post({ trackingNumber: ' test 12345 ', carrier: 'mock' });
  assert.equal(res.status, 200);
  const { data } = await res.json();
  assert.equal(data.trackingNumber, 'TEST12345');
  assert.equal(data.mode, 'live');
  assert.equal(data.status.code, 'arrived');
  assert.equal(data.events[0].location, 'JALANDHAR');
  assert.equal(data.cached, false);
  const labels = Object.fromEntries(data.details.map((d) => [d.label, d.value]));
  assert.equal(labels['Consignee Name'], 'R. K.');
  assert.equal(labels.Mobile, '•••••• 3210');
  assert.ok(!('Address' in labels));

  const again = await (await fetch(`${base}/tracking/TEST12345?carrier=mock`)).json();
  assert.equal(again.data.cached, true);
  assert.equal(calls, 1);
});

test('not found returns 404', async () => {
  behaviour = 'missing';
  const res = await post({ trackingNumber: 'MISSING1', carrier: 'mock' });
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'SHIPMENT_NOT_FOUND');
});

test('carrier failure returns a clean 504 without internals', async () => {
  behaviour = 'down';
  const res = await post({ trackingNumber: 'DOWN1234', carrier: 'mock' });
  assert.equal(res.status, 504);
  const body = await res.json();
  assert.equal(body.error.code, 'CARRIER_UNAVAILABLE');
  assert.ok(!JSON.stringify(body).includes('mock timeout'));
});

test('UPS numbers are detected and sent to the official site', async () => {
  const { data } = await (await post({ trackingNumber: '1Z999AA10123456784' })).json();
  assert.equal(data.carrier.id, 'ups');
  assert.equal(data.mode, 'external');
  assert.match(data.externalUrl, /^https:\/\/www\.ups\.com\/track\?tracknum=1Z999AA10123456784$/);
});

// Auto mode (no carrier sent) with only the mock as live carrier, so no real network.
async function withOnlyMock(fn) {
  const i = carriers.findIndex((c) => c.id === 'm5c');
  const [m5c] = carriers.splice(i, 1);
  try {
    await fn();
  } finally {
    carriers.splice(i, 0, m5c);
  }
}

test('auto mode finds the shipment without a carrier being chosen', () =>
  withOnlyMock(async () => {
    const res = await post({ trackingNumber: 'AUTO1234' });
    assert.equal(res.status, 200);
    const { data } = await res.json();
    assert.equal(data.mode, 'live');
    assert.equal(data.carrier.id, 'mock');
  }));

test('auto mode: not found returns likely couriers, not an error', () =>
  withOnlyMock(async () => {
    behaviour = 'missing';
    const res = await post({ trackingNumber: '1234567890' });
    assert.equal(res.status, 200);
    const { data } = await res.json();
    assert.equal(data.mode, 'lookup');
    assert.equal(data.reason, 'not_found');
    assert.equal(data.candidates[0].id, 'dhl'); // 10 digits -> DHL hint ranked first
    assert.equal(data.candidates[0].likely, true);
    assert.ok(data.candidates.every((c) => c.url.startsWith('https://')));
  }));

test('auto mode: carrier down returns a lookup with the carrier site, not a 5xx', () =>
  withOnlyMock(async () => {
    behaviour = 'down';
    const res = await post({ trackingNumber: 'D12345678' });
    assert.equal(res.status, 200);
    const { data } = await res.json();
    assert.equal(data.mode, 'lookup');
    assert.equal(data.reason, 'unavailable');
    assert.equal(data.candidates[0].id, 'mock');
    assert.equal(data.candidates[1].id, 'dtdc'); // letter + 8 digits -> DTDC hint next
  }));

test('malformed JSON is a 400, unknown route is a 404', async () => {
  const bad = await fetch(`${base}/tracking/track`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
  assert.equal(bad.status, 400);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});
