// Usage: npm run probe -- 44872002
// Saves M5C's raw result HTML to probe-output/ and prints what the parser extracted.
// The saved file contains real shipment data: do not commit it (it is in .gitignore).
import { mkdir, writeFile } from 'node:fs/promises';
import { fetchM5cHtml } from '../src/integrations/m5c/index.js';
import { parseM5cHtml } from '../src/integrations/m5c/parse.js';
import { toTrackingResult } from '../src/utils/normalize.js';
import { findCarrier } from '../src/integrations/carriers.js';

const awb = (process.argv[2] || '').trim().toUpperCase();
if (!awb) {
  console.error('Usage: npm run probe -- <AWB number>');
  process.exit(1);
}

const html = await fetchM5cHtml(awb);
await mkdir('probe-output', { recursive: true });
const file = `probe-output/m5c-${awb.replace(/[^\w-]/g, '')}.html`;
await writeFile(file, html);
console.log(`Saved raw M5C response to ${file}\n`);

const raw = parseM5cHtml(html, awb);
console.log('Parsed:', JSON.stringify(raw, null, 2));
if (raw.found) console.log('\nNormalized:', JSON.stringify(toTrackingResult(raw, findCarrier('m5c'), awb), null, 2));
