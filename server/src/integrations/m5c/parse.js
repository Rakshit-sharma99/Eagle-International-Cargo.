// Parser for M5C's tracking result page.
//
// parseResultCard() reads M5C's real layout (captured 29 Nov 2026):
//   #TRACKING                       result block; absent when the AWB is unknown
//   #lblMainStatus                  overall status, e.g. "At Hub / Processing"
//   .detail-item h4 + p             Shipment Date, Origin, Destination, No of Pcs
//   #txtconsignee, #lblEstimated    consignee name, M5C's delivery estimate
//   .fwd-info                       "Forwarder : <name>" (often empty)
//   .progress-steps .step-node      5-step bar; classes completed / active
//   #TRACKING table                 Date | Time | Location | Progress (newest first)
//
// If M5C changes its layout and #TRACKING disappears from a real result, the
// generic table/label parser below is used as a fallback.
import * as cheerio from 'cheerio';

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const LOOKS_LIKE_DATE = /\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}/;

const COLUMN_HINTS = {
  date: /date|time/i,
  location: /location|place|city|branch|hub|station|office/i,
  activity: /status|activity|event|remark|detail|description|scan/i,
};

const FIELD_HINTS = [
  ['status', /^(current|latest|delivery|shipment)?\s*status$/i],
  ['origin', /origin|booking\s*(branch|station|city)|^from$/i],
  ['destination', /destination|^to$/i],
  ['bookedAt', /(booking|shipment|ship|pickup)\s*date/i],
  ['expectedDelivery', /expected|estimated|\bedd\b/i],
];

const NOT_FOUND = /no\s+record|not\s+found|no\s+data|invalid\s+(awb|tracking|number)|does\s+not\s+exist/i;

function readRows($, table) {
  const rows = [];
  $(table)
    .find('tr')
    .each((_, tr) => {
      if ($(tr).closest('table')[0] !== table) return;
      const cells = $(tr).children('th, td').map((__, c) => clean($(c).text())).get();
      if (cells.some(Boolean)) rows.push(cells);
    });
  return rows;
}

function asHistory(rows) {
  if (rows.length < 2) return null;
  const header = rows[0];
  if (header.some((h) => LOOKS_LIKE_DATE.test(h))) return null;
  const cols = {};
  header.forEach((label, i) => {
    for (const [key, re] of Object.entries(COLUMN_HINTS)) {
      if (cols[key] === undefined && re.test(label)) {
        cols[key] = i;
        break;
      }
    }
  });
  if (cols.date === undefined || cols.activity === undefined) return null;
  return rows
    .slice(1)
    .map((r) => ({
      dateTime: r[cols.date] || '',
      location: cols.location !== undefined ? r[cols.location] || '' : '',
      activity: r[cols.activity] || '',
    }))
    .filter((e) => e.activity || e.dateTime);
}

// ASP.NET pages often show results in labels like <span id="ContentPlaceHolder1_lblOrigin">DELHI</span>.
// The label text comes from the id: "lblBookingDate" -> "Booking Date".
function fromAspLabels($) {
  const pairs = [];
  $('span[id], label[id]').each((_, el) => {
    const id = $(el).attr('id') || '';
    const m = id.match(/(?:^|_)lbl_?([A-Za-z0-9]+)$/i);
    if (!m || $(el).children('span[id], label[id], table').length) return;
    const value = clean($(el).text());
    if (!value) return;
    const label = m[1].replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b(Awb|No)\b/g, (w) => w.toUpperCase()).trim();
    pairs.push({ label, value });
  });
  return pairs;
}

function asPairs(rows) {
  const pairs = [];
  for (const r of rows) {
    if (r.length % 2 !== 0) continue;
    for (let i = 0; i < r.length; i += 2) {
      const label = r[i].replace(/[:\s-]+$/, '');
      if (label && r[i + 1] && label.length <= 40) pairs.push({ label, value: r[i + 1] });
    }
  }
  return pairs;
}

const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

function parseResultCard($, root) {
  const text = (sel) => clean(root.find(sel).first().text());
  const fields = {};
  const details = [];

  const status = text('#lblMainStatus');
  if (status) fields.status = status;

  root.find('.detail-item').each((_, el) => {
    const label = clean($(el).find('h4').first().text());
    const value = clean($(el).find('p').first().text());
    if (!label || !value) return;
    if (/shipment\s*date|booking\s*date/i.test(label)) fields.bookedAt = value;
    else if (/^origin/i.test(label)) fields.origin = value;
    else if (/^destination/i.test(label)) fields.destination = value;
    else details.push({ label: /no\.?\s*of\s*pcs|pieces/i.test(label) ? 'Pieces' : titleCase(label), value });
  });

  const consignee = text('#txtconsignee');
  if (consignee) details.unshift({ label: 'Consignee', value: consignee });
  const forwarder = clean(root.find('.fwd-info').first().text()).replace(/^forwarder\s*:?\s*/i, '');
  if (forwarder) details.push({ label: 'Forwarder', value: forwarder });
  const estimate = text('#lblEstimated').replace(/^estimated\s*:?\s*/i, '');
  if (estimate) fields.expectedDelivery = estimate;

  const events = [];
  const table = root.find('table').first();
  const headers = table.find('tr').first().children('th, td').map((_, c) => clean($(c).text()).toLowerCase()).get();
  const col = (re) => headers.findIndex((h) => re.test(h));
  const di = col(/date/);
  const ti = col(/time/);
  const li = col(/location|place|city/);
  const ai = col(/progress|status|activity|remark|event|detail/);
  table
    .find('tr')
    .slice(1)
    .each((_, tr) => {
      const cells = $(tr).children('td').map((__, c) => clean($(c).text())).get();
      if (!cells.some(Boolean)) return;
      const time = ti >= 0 ? (cells[ti] || '').replace(/^(\d{1,2}:\d{2}):\d{2}$/, '$1') : '';
      events.push({
        dateTime: [di >= 0 ? cells[di] : '', time].filter(Boolean).join(' '),
        location: li >= 0 ? (cells[li] || '').toUpperCase() : '',
        activity: ai >= 0 ? cells[ai] || '' : '',
      });
    });

  const progress = root
    .find('.progress-steps .step-node')
    .map((_, el) => ({
      label: clean($(el).find('.step-label-text').first().text()),
      state: $(el).hasClass('active') ? 'current' : $(el).hasClass('completed') ? 'done' : 'pending',
    }))
    .get()
    .filter((s) => s.label);

  const found = Boolean(text('#lblawbnono') || status || events.length);
  return { found, fields, events, details, progress };
}

export function parseM5cHtml(html, trackingNumber) {
  const $ = cheerio.load(html);
  $('script, style, noscript, header, footer, nav').remove();

  const card = $('#TRACKING');
  if (card.length) return parseResultCard($, card);

  const events = [];
  const pairs = [];
  const tables = $('table').filter((_, t) => $(t).find('table').length === 0).toArray();
  for (const table of tables) {
    const rows = readRows($, table);
    if (!rows.length) continue;
    const history = asHistory(rows);
    if (history?.length) events.push(...history);
    else pairs.push(...asPairs(rows));
  }

  // Labelled fields that were not already read from a table
  const seen = new Set(pairs.map((p) => `${p.label.toLowerCase()}|${p.value}`));
  for (const p of fromAspLabels($)) {
    if (!seen.has(`${p.label.toLowerCase()}|${p.value}`)) pairs.push(p);
  }

  const fields = {};
  const details = [];
  for (const p of pairs) {
    if (p.value.toUpperCase() === trackingNumber.toUpperCase()) continue;
    const hit = FIELD_HINTS.find(([key, re]) => !fields[key] && re.test(p.label));
    if (hit) fields[hit[0]] = p.value;
    else details.push(p);
  }

  const hasData = events.length > 0 || pairs.length > 0;
  const found = hasData && !(events.length === 0 && NOT_FOUND.test(clean($('body').text())));
  return { found, fields, events, details, progress: [] };
}
