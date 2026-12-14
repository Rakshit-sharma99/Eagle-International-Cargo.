# API reference

Base URL: `/api`. Every response uses one envelope:

```json
{ "success": true,  "data": { ... } }
{ "success": false, "error": { "code": "SHIPMENT_NOT_FOUND", "message": "..." } }
```

## POST /api/tracking/track
Body: `{ "trackingNumber": "44872002", "carrier": "m5c" }` (`carrier` optional)

## GET /api/tracking/:trackingNumber?carrier=m5c
Same result as the POST, for shareable links.

### Live result (`mode: "live"`)
```json
{
  "trackingNumber": "44872002",
  "carrier": { "id": "m5c", "name": "M5C Logistics", "website": "https://m5clogs.com" },
  "mode": "live",
  "status": { "code": "in_transit", "label": "In transit", "raw": "IN TRANSIT" },
  "origin": "DELHI",
  "destination": "PHAGWARA",
  "bookedAt": "12/11/2026",
  "expectedDelivery": null,
  "lastEvent": { "date": "14/11/2026", "time": "09:05 AM" },
  "details": [{ "label": "Consignee", "value": "T. P." }, { "label": "Pieces", "value": "1" }],
  "progress": [{ "label": "Information Received", "state": "done" }, { "label": "At Hub", "state": "current" }],
  "events": [
    { "date": "14/11/2026", "time": "09:05 AM", "location": "JALANDHAR", "activity": "Arrived at hub",
      "status": { "code": "arrived", "label": "Arrived at facility" } }
  ],
  "fetchedAt": "2026-11-29T10:44:00.000Z",
  "cached": false,
  "stale": false
}
```
- `status.code`: `booked`, `picked_up`, `in_transit`, `arrived`, `out_for_delivery`, `delivered`, `attempted`, `exception`, or `other` (carrier wording not recognised; `label` then holds the carrier's own text).
- `progress` is the carrier's own progress bar when it has one (`done` / `current` / `pending`), otherwise `null`.
- `events` are newest first. Fields the carrier does not provide are `null` or omitted from `details`.
- `stale: true` means the carrier did not respond and this is the last saved result from `fetchedAt` (kept at most `CACHE_RETENTION_HOURS`).

### External result (`mode: "external"`)
```json
{ "trackingNumber": "1Z...", "carrier": { "id": "ups", "name": "UPS", ... }, "mode": "external",
  "externalUrl": "https://www.ups.com/track?tracknum=1Z..." }
```

### Errors
| Status | code | When |
|---|---|---|
| 400 | INVALID_TRACKING_NUMBER | Not 4–30 letters, digits or hyphens |
| 400 | UNKNOWN_CARRIER | `carrier` is not a known id |
| 404 | SHIPMENT_NOT_FOUND | Carrier has no record |
| 429 | RATE_LIMITED | More than `RATE_LIMIT_PER_MINUTE` tracking requests per IP |
| 502 / 504 | CARRIER_UNAVAILABLE | Carrier unreachable / timed out, and no saved copy exists |
| 500 | INTERNAL_ERROR | Unexpected server error (details only in server logs) |

## GET /api/carriers
`[{ "id": "m5c", "name": "M5C Logistics", "website": "...", "mode": "live" }, ...]`

## GET /api/health
`{ "status": "ok", "uptimeSeconds": 123, "database": "connected" }`
