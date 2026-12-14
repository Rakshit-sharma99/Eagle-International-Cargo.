# Carrier integrations: status and limitations

| Carrier | Mode | How it works | What is needed for live tracking |
|---|---|---|---|
| M5C Logistics | **Live** | Submits M5C's public tracking form (`m5clogs.com/track.aspx`), same as a browser. No login. Parser built from M5C's real result page for AWB 44872002 (captured 29 Nov 2026). | Client should let M5C know the site displays their tracking. |
| DTDC | External link | Customer is sent to DTDC's official tracking page | Ask DTDC for business API access |
| Shree Maruti | External link | Customer is sent to the Shree Maruti website | No public developer API confirmed; ask Shree Maruti for approved access |
| Delhivery | External link | Customer is sent to the Delhivery website | Official B2C tracking API exists; needs Eagle's Delhivery account token |
| DHL | External link | Opens DHL tracking with the number filled in | DHL developer portal account; the right API depends on the DHL service Eagle uses |
| UPS | External link (auto-detected from `1Z...` numbers) | Opens UPS tracking with the number filled in | UPS developer app with OAuth credentials |

**Before launch:** open each external link once and confirm it still lands on the carrier's tracking page.

## M5C details
- Found: the response contains a `#TRACKING` block (status, shipment date, origin,
  destination, pieces, consignee, estimate, 5-step progress bar, history table).
- Not found: the response is the empty form with no `#TRACKING` block.
- M5C's "Last updated" line is the page render time, not a shipment event, so it is ignored.
- If M5C redesigns the page, `parse.js` falls back to a generic table reader, and
  `npm run probe -- <AWB>` saves the new markup for updating the parser.
- Tests: `test/parse.test.js` and `test/m5c-adapter.test.js` run against the captured
  markup (consignee name anonymised) through a local stand-in server.

## Rules for every integration
- Use official APIs or officially public tracking pages only.
- Never bypass CAPTCHAs, logins or bot protection. If a carrier adds them, switch that carrier to `mode: 'external'`.
- Credentials go in `server/.env` only, never in the client.
- Never invent events or statuses: if the carrier returns nothing, the customer sees "not found".

## Adding a live integration
1. Create `server/src/integrations/<carrier>/index.js` exporting `trackShipment(awb)`.
2. Return `{ found, fields: { status, origin, destination, bookedAt, expectedDelivery }, events: [{ dateTime, location, activity }], details: [{ label, value }] }`.
3. Throw `CarrierError('TIMEOUT' | 'UNREACHABLE' | 'HTTP' | 'LAYOUT_CHANGED', message)` when the carrier itself fails.
4. In `server/src/integrations/carriers.js`, set that carrier to `mode: 'live'` with `track: trackShipment`.
5. Add tests with a mock fixture in `server/test/fixtures/` (label it as mock data).

Normalization, status mapping, privacy masking, caching and error handling are shared, so nothing else changes.

## Carrier identification
Numeric AWBs look the same across Indian couriers, so guessing from the number would be unreliable. The site:
1. Uses the carrier the customer picks, if any.
2. Otherwise detects formats that belong to exactly one carrier (currently UPS `1Z` + 16 characters).
3. Otherwise uses `DEFAULT_CARRIER` (M5C, since Eagle's bookings currently go through M5C).
