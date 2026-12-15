// End-to-end test of the M5C adapter against a LOCAL stand-in for m5clogs.com
// that serves M5C's real markup (see fixtures). Exercises: loading the form,
// carrying hidden fields + session cookie, posting the AWB, parsing, API response.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { clearMemoryCache } from '../src/services/cacheStore.js';

const found = readFileSync(new URL('./fixtures/m5c-real-44872002.html', import.meta.url), 'utf8');
const missing = readFileSync(new URL('./fixtures/m5c-real-not-found.html', import.meta.url), 'utf8');
const posts = [];
let m5c;
let api;
let base;

before(async () => {
  m5c = http.createServer((req, res) => {
    if (req.method === 'GET') {
      res.setHeader('Set-Cookie', 'ASP.NET_SessionId=abc123; path=/; HttpOnly');
      return res.end(missing); // the empty form, as on first load
    }
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const form = new URLSearchParams(body);
      posts.push({ form, cookie: req.headers.cookie, type: req.headers['content-type'] });
      res.end(form.get('text').trim() === '44872002' ? found : missing);
    });
  });
  await new Promise((r) => m5c.listen(5999, '127.0.0.1', r));
  api = createApp().listen(0);
  await new Promise((r) => api.once('listening', r));
  base = `http://127.0.0.1:${api.address().port}/api`;
});
after(() => {
  m5c.close();
  api.close();
});
beforeEach(() => {
  posts.length = 0;
  clearMemoryCache();
});

test('tracks 44872002 end to end with the exact form submission M5C expects', async () => {
  const res = await fetch(`${base}/tracking/44872002`);
  assert.equal(res.status, 200);
  const { data } = await res.json();

  const { form, cookie, type } = posts[0];
  assert.equal(form.get('__VIEWSTATE'), 'TESTVIEWSTATE');
  assert.equal(form.get('__EVENTVALIDATION'), 'TESTEVENTVALIDATION');
  assert.equal(form.get('text'), '44872002\r\n');
  assert.equal(form.get('Button1'), 'Track Now');
  assert.equal(cookie, 'ASP.NET_SessionId=abc123');
  assert.equal(type, 'application/x-www-form-urlencoded');

  assert.equal(data.carrier.id, 'm5c');
  assert.equal(data.status.code, 'arrived');
  assert.equal(data.status.raw, 'At Hub / Processing');
  assert.equal(data.origin, 'India');
  assert.equal(data.destination, 'NEW ZEALAND');
  assert.equal(data.bookedAt, '05/08/2026');
  assert.equal(data.expectedDelivery, '7-10 business days');
  assert.deepEqual(data.lastEvent, { date: '06/08/2026', time: '19:07' });
  assert.equal(data.events.length, 3);
  assert.equal(data.events[2].activity, 'Shipment left from hub');
  assert.equal(data.events[2].status.code, 'in_transit');
  assert.deepEqual(data.details, [
    { label: 'Consignee', value: 'T. P.' },
    { label: 'Pieces', value: '1' },
  ]);
  assert.equal(data.progress.find((s) => s.state === 'current').label, 'At Hub');
});

test('unknown AWB with M5C named explicitly returns 404 SHIPMENT_NOT_FOUND', async () => {
  const res = await fetch(`${base}/tracking/99999999?carrier=m5c`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'SHIPMENT_NOT_FOUND');
});

test('unknown AWB in auto mode returns other likely couriers instead of an error', async () => {
  const res = await fetch(`${base}/tracking/99999998`);
  assert.equal(res.status, 200);
  const { data } = await res.json();
  assert.equal(data.mode, 'lookup');
  assert.equal(data.reason, 'not_found');
  assert.deepEqual(data.checked.map((c) => c.id), ['m5c']);
  assert.ok(data.candidates.length >= 5);
});
