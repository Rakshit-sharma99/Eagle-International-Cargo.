import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseM5cHtml } from '../src/integrations/m5c/parse.js';

const fixture = readFileSync(new URL('./fixtures/m5c-result.html', import.meta.url), 'utf8');

test('reads label/value fields and history from a result page', () => {
  const raw = parseM5cHtml(fixture, 'TEST12345');
  assert.equal(raw.found, true);
  assert.equal(raw.fields.origin, 'DELHI');
  assert.equal(raw.fields.destination, 'PHAGWARA');
  assert.equal(raw.fields.bookedAt, '12/11/2026');
  assert.equal(raw.events.length, 3);
  assert.equal(raw.events[0].activity, 'Shipment booked');
});

test('ignores navigation tables and the echoed tracking number', () => {
  const raw = parseM5cHtml(fixture, 'test12345');
  assert.ok(!raw.details.some((d) => d.label === 'Home' || d.value === 'TEST12345'));
});

test('detects a "no record" page', () => {
  const raw = parseM5cHtml('<html><body><form><span>No Record Found</span></form></body></html>', 'X1234');
  assert.equal(raw.found, false);
});

test('reads ASP.NET label fields when results are not in tables', () => {
  const html = `<html><body><form>
    <span id="ContentPlaceHolder1_lblOrigin">DELHI</span>
    <span id="ContentPlaceHolder1_lblDestination">PHAGWARA</span>
    <span id="ContentPlaceHolder1_lblStatus">IN TRANSIT</span>
    <span id="ContentPlaceHolder1_lblWeight">1.2 KG</span>
    <table><tr><th>Date</th><th>Location</th><th>Remarks</th></tr>
      <tr><td>14/11/2026 09:05</td><td>JALANDHAR</td><td>Arrived</td></tr></table>
  </form></body></html>`;
  const raw = parseM5cHtml(html, '44872002');
  assert.equal(raw.found, true);
  assert.equal(raw.fields.origin, 'DELHI');
  assert.equal(raw.fields.destination, 'PHAGWARA');
  assert.equal(raw.fields.status, 'IN TRANSIT');
  assert.deepEqual(raw.details, [{ label: 'Weight', value: '1.2 KG' }]);
  assert.equal(raw.events.length, 1);
});

const real = readFileSync(new URL('./fixtures/m5c-real-44872002.html', import.meta.url), 'utf8');
const realMissing = readFileSync(new URL('./fixtures/m5c-real-not-found.html', import.meta.url), 'utf8');

test('real M5C markup: reads every field', () => {
  const raw = parseM5cHtml(real, '44872002');
  assert.equal(raw.found, true);
  assert.deepEqual(raw.fields, {
    status: 'At Hub / Processing',
    bookedAt: '05/08/2026',
    origin: 'India',
    destination: 'NEW ZEALAND',
    expectedDelivery: '7-10 business days',
  });
  assert.deepEqual(raw.details, [
    { label: 'Consignee', value: 'TEST PERSON' },
    { label: 'Pieces', value: '1' },
  ]);
  assert.deepEqual(raw.events, [
    { dateTime: '06/08/2026 19:07', location: 'DEL', activity: 'Shipment Received At Hub' },
    { dateTime: '05/08/2026 16:38', location: 'LUDHIA', activity: 'Shipment Received At Hub' },
    { dateTime: '05/08/2026 16:18', location: 'LUDHIA', activity: 'Shipment left from hub' },
  ]);
  assert.deepEqual(
    raw.progress.map((s) => `${s.label}:${s.state}`),
    ['Information Received:done', 'At Hub:current', 'In Transit:pending', 'Out for Delivery:pending', 'Delivered:pending'],
  );
});

test('real M5C markup: unknown AWB is not found', () => {
  assert.equal(parseM5cHtml(realMissing, '99999999').found, false);
});
