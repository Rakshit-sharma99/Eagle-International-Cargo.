# Eagle International & Cargo: shipment tracking

A MERN website where customers enter their AWB number and see their shipment's
status and journey on Eagle's own site.

- **Live tracking:** M5C Logistics (via M5C's public tracking page; parser built from M5C's real result page)
- **Other carriers** (DTDC, Shree Maruti, Delhivery, DHL, UPS): customers get a
  one-tap link to the carrier's official tracking page until authorised access exists.
  See `docs/CARRIERS.md`.

## Before launch checklist
- [ ] Search 44872002 on the running site and confirm it shows the M5C result
- [ ] Fill in `client/src/config/site.js` with Eagle's real phone, WhatsApp, email and address
- [ ] Add Eagle's logo (`client/public/logo.svg`) and swap it into `Header.jsx`; update brand colours in `client/src/styles/index.css` if Eagle has official ones
- [ ] Client reviews the Privacy policy and Terms of use pages
- [ ] Client confirms with M5C that showing their tracking on Eagle's site is fine
- [ ] Check every external carrier link in `server/src/integrations/carriers.js`
- [ ] Create a MongoDB Atlas cluster and set `MONGODB_URI` in production

## Quick start (Windows, macOS or Linux)
Requires Node.js 20 or newer (https://nodejs.org).

```bash
cd R:\FREELANCING\EagleInt
npm run setup     # installs everything (first time only)
npm run dev       # starts the API and the website together
```
Open **http://localhost:5173** and track `44872002`.

- Website: http://localhost:5173
- API: http://localhost:5000/api/health
- No `.env` file is needed to run locally; defaults are built in. Copy
  `server/.env.example` to `server/.env` only to change settings.
- Without `MONGODB_URI` the server uses an in-memory cache and skips the search log.

### If tracking shows "not responding" or "no shipment found"
1. Run `npm run probe -- 44872002` from the project root.
2. It saves M5C's raw page to `server/probe-output/m5c-44872002.html` and prints what was parsed.
3. If the parsed output is empty or wrong, adjust `server/src/integrations/m5c/parse.js`
   (or share that HTML file) so the parser matches M5C's real layout.
   Setting `M5C_SAVE_RESPONSES=true` in `server/.env` keeps the latest M5C page while testing.

## Tests
```bash
npm test
```
Covers the M5C parser, status mapping, privacy masking, validation (including
NoSQL-injection payloads), caching, not-found, carrier failure and UPS detection.
Tests use mock data in `server/test/fixtures/`, which is clearly labelled and
never used outside tests.

## Capturing a real M5C response
```bash
npm run probe -- 44872002
```
Saves M5C's raw page to `server/probe-output/` (git-ignored, contains real
shipment data) and prints the parsed and normalized result.

## How it works
```
Customer → React (client/) → POST /api/tracking/track → trackingService
   → cache (MongoDB TTL / memory) → carrier adapter (integrations/) → normalize → response
```
- Results are cached for 10 minutes (not-found for 2). Concurrent searches for one AWB share one carrier request.
- If a carrier is down, the last result (up to 24 h old) is shown with its time clearly stated; otherwise a clear error with "Try again".
- Addresses and emails from carriers are removed; names become initials; phones show the last 4 digits.

## Security
Helmet headers, strict CORS (`CLIENT_ORIGIN`), 10 kb JSON limit, rate limiting
(20 tracking requests/min per IP, 120 total), strict input validation, Mongoose
`sanitizeFilter`, no stack traces in responses, logs record route patterns
rather than URLs so tracking numbers never reach the logs, secrets only in
`server/.env` (git-ignored).

## Database
| Collection | Holds | Retention |
|---|---|---|
| `trackingcaches` | Normalized carrier results, keyed by carrier + AWB | Auto-deleted after `CACHE_RETENTION_HOURS` (24) |
| `trackingsearches` | Anonymous counts: carrier, outcome, time. No AWBs or IPs | Auto-deleted after `SEARCH_LOG_RETENTION_DAYS` (90) |

Carrier configuration lives in code (`carriers.js`) rather than the database:
there are six carriers and changing one means changing code anyway.

## Deploy
**Backend** (Railway or similar): root `server/`, start `npm start`. Set
`NODE_ENV=production`, `CLIENT_ORIGIN=https://<your-domain>`, `MONGODB_URI`.

**Frontend** (Vercel): root `client/`, build `npm run build`, output `dist`. Set
`VITE_API_URL=https://<backend-url>`. `vercel.json` handles page routing and
security headers.

## Project structure
```
server/
  server.js                     startup and graceful shutdown
  src/app.js                    Express setup and security middleware
  src/config/                   env.js (settings), db.js (MongoDB)
  src/routes/ controllers/      HTTP layer
  src/services/                 trackingService (flow), cacheStore
  src/integrations/             carriers.js registry, m5c/ adapter and parser
  src/models/                   TrackingCache, TrackingSearch
  src/middleware/ utils/        errors, rate limits, logging, normalization
  scripts/probe.js              capture a real M5C response
  test/                         node:test suites and mock fixtures
client/
  src/config/site.js            company details (fill in before launch)
  src/pages/                    Home, Track, Privacy, Terms, 404
  src/components/               layout/, tracking/, feedback/
  src/hooks/ services/ utils/   data fetching and helpers
docs/                           API.md, CARRIERS.md
```
