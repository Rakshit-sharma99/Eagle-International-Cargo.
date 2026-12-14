// Turns raw carrier data into the one response shape the frontend understands.

// Order matters: more specific phrases first.
const STATUS_RULES = [
  ['attempted', 'Delivery attempted', /undeliver|not delivered|attempt|door locked|consignee not available|refused/i],
  ['delivered', 'Delivered', /\bdelivered\b/i],
  ['out_for_delivery', 'Out for delivery', /out for delivery|\bofd\b|dispatched for delivery/i],
  ['exception', 'Exception', /exception|delay|on hold|\bheld\b|\brto\b|return|damage|lost|misroute/i],
  ['arrived', 'Arrived at facility', /arriv|received at|reached|in-?scan|\bat hub\b/i],
  ['in_transit', 'In transit', /transit|depart|dispatch|forward|connect|\bleft\b|out-?scan/i],
  ['picked_up', 'Picked up', /pick(ed)?\s*-?up/i],
  ['booked', 'Shipment booked', /book|manifest|created|accepted|received/i],
];

export function classifyStatus(text) {
  if (!text) return null;
  const rule = STATUS_RULES.find(([, , re]) => re.test(text));
  return rule ? { code: rule[0], label: rule[1] } : null;
}

export function splitDateTime(raw = '') {
  const m = raw.match(/^(.*?)[\s,]+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?)$/i);
  return m ? { date: m[1].trim(), time: m[2].trim() } : { date: raw.trim() || null, time: null };
}

// Indian sites write dd/mm/yyyy, so numeric dates are read day-first.
export function toTimestamp(raw = '') {
  const m = raw.match(/(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})(?:\D+(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?)?/i);
  if (m) {
    const [, d, mo, y, h = '0', mi = '0', ap] = m;
    let hour = Number(h);
    if (ap?.toLowerCase() === 'pm' && hour < 12) hour += 12;
    if (ap?.toLowerCase() === 'am' && hour === 12) hour = 0;
    const year = y.length === 2 ? 2000 + Number(y) : Number(y);
    return new Date(year, Number(mo) - 1, Number(d), hour, Number(mi)).getTime();
  }
  const t = Date.parse(raw);
  return Number.isNaN(t) ? null : t;
}

// Personal details: phone numbers keep their last 4 digits, names become initials,
// addresses and emails are dropped entirely.
const NAME_LABEL = /name|consignee|consignor|sender|receiver|shipper|customer/i;
const DROP_LABEL = /address|e-?mail|pin\s*code|pincode|gst|aadhaar|pan\b/i;
const PHONE_LABEL = /phone|mobile|contact|cell/i;

export function protectDetail({ label, value }) {
  if (DROP_LABEL.test(label) || /@/.test(value)) return null;
  const digits = value.replace(/\D/g, '');
  if (PHONE_LABEL.test(label) || digits.length >= 10) {
    return digits.length >= 4 ? { label, value: `•••••• ${digits.slice(-4)}` } : null;
  }
  if (NAME_LABEL.test(label)) {
    const initials = value
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `${w[0].toUpperCase()}.`)
      .join(' ');
    return initials ? { label, value: initials } : null;
  }
  return { label, value };
}

export function toTrackingResult(raw, carrier, trackingNumber) {
  const stamped = raw.events.map((e, i) => ({ e, i, t: toTimestamp(e.dateTime) }));
  const sortable = stamped.every((s) => s.t !== null);
  // Newest first. If any date is unreadable, keep the carrier's order but make sure newest is on top.
  const ordered = sortable
    ? stamped.sort((a, b) => b.t - a.t)
    : stamped.length > 1 && toTimestamp(stamped[0].e.dateTime) < toTimestamp(stamped.at(-1).e.dateTime)
      ? stamped.reverse()
      : stamped;

  const events = ordered.map(({ e }) => {
    const { date, time } = splitDateTime(e.dateTime);
    return {
      date,
      time,
      location: e.location || null,
      activity: e.activity || null,
      status: classifyStatus(e.activity),
    };
  });

  const latest = events[0];
  const rawStatus = raw.fields.status || latest?.activity || null;

  return {
    trackingNumber,
    carrier: { id: carrier.id, name: carrier.name, website: carrier.website },
    mode: 'live',
    status: rawStatus ? { ...(classifyStatus(rawStatus) ?? { code: 'other', label: rawStatus }), raw: rawStatus } : null,
    origin: raw.fields.origin || null,
    destination: raw.fields.destination || null,
    bookedAt: raw.fields.bookedAt || null,
    expectedDelivery: raw.fields.expectedDelivery || null,
    lastEvent: latest ? { date: latest.date, time: latest.time } : null,
    details: raw.details.map(protectDetail).filter(Boolean),
    // The carrier's own progress bar, if it has one: [{ label, state: done | current | pending }]
    progress: raw.progress?.length ? raw.progress : null,
    events,
  };
}
