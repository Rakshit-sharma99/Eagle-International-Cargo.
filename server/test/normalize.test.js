import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyStatus, splitDateTime, protectDetail, toTrackingResult } from '../src/utils/normalize.js';

test('maps carrier wording to standard statuses', () => {
  assert.equal(classifyStatus('Shipment Delivered')?.code, 'delivered');
  assert.equal(classifyStatus('Undelivered - door locked')?.code, 'attempted');
  assert.equal(classifyStatus('Out for Delivery')?.code, 'out_for_delivery');
  assert.equal(classifyStatus('Arrived at hub')?.code, 'arrived');
  assert.equal(classifyStatus('Departed from facility')?.code, 'in_transit');
  assert.equal(classifyStatus('RTO initiated')?.code, 'exception');
  assert.equal(classifyStatus('Something unusual'), null);
});

test('splits date and time', () => {
  assert.deepEqual(splitDateTime('12/11/2026 10:15 AM'), { date: '12/11/2026', time: '10:15 AM' });
  assert.deepEqual(splitDateTime('12 Nov 2026'), { date: '12 Nov 2026', time: null });
});

test('protects personal details', () => {
  assert.deepEqual(protectDetail({ label: 'Consignee Name', value: 'Ravi Kumar' }), { label: 'Consignee Name', value: 'R. K.' });
  assert.deepEqual(protectDetail({ label: 'Mobile', value: '9876543210' }), { label: 'Mobile', value: '•••••• 3210' });
  assert.equal(protectDetail({ label: 'Address', value: '12 Model Town' }), null);
  assert.equal(protectDetail({ label: 'Note', value: 'a@b.com' }), null);
  assert.deepEqual(protectDetail({ label: 'Weight', value: '2.5 KG' }), { label: 'Weight', value: '2.5 KG' });
});

test('orders events newest first and derives current status', () => {
  const raw = {
    fields: {},
    details: [],
    events: [
      { dateTime: '12/11/2026 10:15 AM', location: 'DELHI', activity: 'Shipment booked' },
      { dateTime: '14/11/2026 09:05 AM', location: 'JALANDHAR', activity: 'Out for delivery' },
    ],
  };
  const r = toTrackingResult(raw, { id: 'm5c', name: 'M5C Logistics', website: 'x' }, 'A1234');
  assert.equal(r.events[0].location, 'JALANDHAR');
  assert.equal(r.status.code, 'out_for_delivery');
  assert.deepEqual(r.lastEvent, { date: '14/11/2026', time: '09:05 AM' });
});
