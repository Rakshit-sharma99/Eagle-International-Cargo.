// M5C Logistics adapter. Submits the PUBLIC tracking form at m5clogs.com/track.aspx
// the same way a customer's browser does. No login, no admin credentials, no
// CAPTCHA involved. If M5C ever adds bot protection, this adapter must stop, not bypass it.
import { mkdir, writeFile } from 'node:fs/promises';
import * as cheerio from 'cheerio';
import { config } from '../../config/env.js';
import { CarrierError } from '../CarrierError.js';
import { parseM5cHtml } from './parse.js';

const BASE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'en-IN,en;q=0.9',
};

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { ...options, redirect: 'follow', signal: AbortSignal.timeout(config.m5c.timeoutMs) });
  } catch (err) {
    if (err.name === 'TimeoutError') throw new CarrierError('TIMEOUT', 'M5C did not respond in time');
    throw new CarrierError('UNREACHABLE', `Could not reach M5C (${err.cause?.code || err.message})`);
  }
  if (!res.ok) throw new CarrierError('HTTP', `M5C responded with HTTP ${res.status}`);
  return res;
}

const sessionCookies = (res) =>
  (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');

export async function fetchM5cHtml(awb) {
  const url = config.m5c.trackUrl;

  // 1. Load the form to collect __VIEWSTATE, __EVENTVALIDATION and any other hidden fields.
  const pageRes = await request(url, { headers: BASE_HEADERS });
  const cookies = sessionCookies(pageRes);
  const $ = cheerio.load(await pageRes.text());
  const form = new URLSearchParams();
  $('input[type="hidden"]').each((_, el) => {
    const name = $(el).attr('name');
    if (name) form.append(name, $(el).attr('value') ?? '');
  });
  if (!form.has('__VIEWSTATE')) {
    throw new CarrierError('LAYOUT_CHANGED', 'Tracking form not found on the M5C page');
  }

  // 2. Post it back with the tracking number, matching the browser request exactly.
  form.append('text', `${awb}\r\n`);
  form.append('Button1', 'Track Now');
  const res = await request(url, {
    method: 'POST',
    headers: {
      ...BASE_HEADERS,
      'Content-Type': 'application/x-www-form-urlencoded',
      Origin: new URL(url).origin,
      Referer: url,
      ...(cookies && { Cookie: cookies }),
    },
    body: form.toString(),
  });
  return res.text();
}

// Development aid: with M5C_SAVE_RESPONSES=true the latest raw M5C page is saved to
// probe-output/m5c-last.html (git-ignored). Keep it off in production: it holds shipment data.
async function saveForInspection(html) {
  if (!config.m5c.saveResponses || config.isProduction) return;
  try {
    await mkdir('probe-output', { recursive: true });
    await writeFile('probe-output/m5c-last.html', html);
  } catch {
    /* saving is best-effort */
  }
}

export async function trackShipment(awb) {
  const html = await fetchM5cHtml(awb);
  await saveForInspection(html);
  return parseM5cHtml(html, awb);
}
