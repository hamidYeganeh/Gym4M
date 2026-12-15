# Clubs and bookings

Apply PostgreSQL migrations 001 through 012 in order. The admin portal uses `/admin/businesses` and the business portal uses `/business/clubs`. Owners and managers need an active business role. The admin role request queue is at `/admin/users/roles`.

## Public discovery

| Method | Path | Response |
| --- | --- | --- |
| GET | /api/v1/discovery/club | Object with items, total, page and pageSize |
| GET | /api/v1/discovery/club/:clubId | Club id and public profile |
| GET | /api/v1/discovery/club/:clubId/images/:imageId | Published logo, cover or gallery image |
| GET | /api/v1/discovery/club/:clubId/slots | Upcoming slots with id, starts, ends, capacity, available and price |

The list accepts search, province, city, sport (resource UUID), page and pageSize (default 20, maximum 100). Only active clubs with an eligible owner are listed. Documents, manager identities and review events are private. Slots accept optional `from` inclusive and `to` exclusive ISO timestamps with seconds and a time zone. Times are stored as instants. The form displays Tehran time. Prices are in toman. Fully booked slots show zero available seats.

## User bookings

Use an authenticated full account session and the project write header `X-Gym4Me-Auth: 1` for POST requests.

| Method | Path | Result |
| --- | --- | --- |
| POST | /api/v1/discovery/club/:clubId/slots/:slotId/bookings | Returns id and expires. Paid slots are temporarily held. Free slots are immediately confirmed. |
| GET | /api/v1/discovery/bookings | Current user's reservations including cancellations |
| POST | /api/v1/discovery/bookings/:bookingId/cancel | Cancels an upcoming reservation |

The POSTs need no body. A duplicate or full reservation returns 409. A past, cancelled or unavailable slot returns 404. Cancellation releases the seat. Booking values are not payment confirmations.

## Management

The two API roots are `/api/v1/admin/businesses` and `/api/v1/business/businesses`. GET the root for the accessible list, GET /options for catalog choices and GET /report for the latest 61 days of reservation events. POST to the root to create a draft. GET or PATCH /:id to read or update a club. PATCH requires the current version. Admins select owner and manager ids. A business account owns its new club and can only access clubs where it is owner or manager.

Submit a draft through POST /:id/status with action, version and optional reason. Admin decisions include approve, revise, reject, suspend, activate, delete and restore. Revise, reject and suspend require a reason. Editing an active club returns it to draft until reviewed. Restore returns a deleted club to draft.

POST /:id/slots accepts starts, ends, capacity and price. Manual slots cannot overlap. The batch planner enforces the weekly hours and dated holiday exclusions. POST /:id/slots/:slotId/cancel cancels a future slot and its reservations.

POST /documents accepts up to five JPEG, PNG or WebP images per multipart request under the file field. Use the returned ids in the profile documents array. GET /documents/:id requires the uploader for unattached drafts or management access to the associated club. The maintenance worker removes unattached uploads after 24 hours when Redis is enabled.

Use NEXT_PUBLIC_MAP_TILES to configure the raster tile URL template. The default is OpenStreetMap. Choose a provider suited to production traffic.

## Verification

Run from apps/backend with a local PostgreSQL DATABASE_URL and a compiled backend.

```sh
npm run test:roles
node --env-file=.env test/club-capacity.mjs
node --env-file=.env test/resources.mjs
```

The role suite uses PGlite. The capacity and resource checks create isolated PostgreSQL schemas and remove them afterward.

## Batch planner

Use POST /:id/slots/plan under either management root. Dates are inclusive ISO dates. Weekdays run from Saturday (0) to Friday (6). Times are local Tehran wall times, durations and gaps are in minutes, and prices are in toman. Send a range up to 93 days. Optional start/end narrow each opening window. Exclusions are ISO dates. For peak pricing, the slot start must fall within [peakStart, peakEnd).

```json
{"from":"2027-02-01","to":"2027-02-14","weekdays":[0,1,2,3,4,5],"duration":90,"gap":15,"capacity":12,"price":150000,"peakStart":"17:00","peakEnd":"22:00","peakPrice":210000,"exclude":["2027-02-08"]}
```

The first call previews items, conflicts, past dates, closures and a digest. Repeat with confirm set to that digest. The server locks the club and recomputes the plan before insertion. Refresh the preview after a 409.

## Saman sandbox

Configure apps/backend/.env using the five BANKTEST entries from .env.example. The terminal id and HTTPS payment, token and verification URLs must come from the merchant panel. Use sandbox.banktest.ir or a subdomain of that host. Set BANKTEST_CALLBACK_URL to the public HTTPS route /api/v1/payments/saman/callback. The adapter expects the form RequestToken contract (termid, resnum, totalamount), payment.aspx POST, and JSON verification returning Success, ResultCode and TransactionDetail with ResNum, RefNum, OriginalAmount and TerminalNumber. Confirm this combination with the specific sandbox merchant before using it. See https://banktest.ir/saman-kish-test-gateway.

Paid reservations hold one seat for up to ten minutes or until the start, whichever comes first. POST /api/v1/payments/bookings/:id with the account session and write header. No amount is accepted from the client. The service converts toman to rial and returns the POST url and fields (Token, RedirectURL). The separate athlete application should submit those fields in a browser and refresh GET /api/v1/discovery/bookings to check payment. The callback returns JSON. Only verified amounts and order ids mark a purchase paid. Late verified payments or cancelled paid reservations require a refund.

The two /api/v1/{admin,business}/payments ledgers show payment status. Finance or super admins can record a test receipt using POST /api/v1/admin/payments/:orderId/reconcile with action settled after the slot ends, or refunded for refund_due, and a receipt. These records do not initiate bank transfers or reversals.

For local development only, after migrations, resource seeding and backend build, run node --env-file=.env scripts/seed-demo-club.mjs from apps/backend. The first run writes a generated business password to the ignored .env.development.local. Re-running fills missing slots for the coming week. Do not deploy the demo account.

## Reception and payouts

Both portals expose POST /api/v1/{admin|business}/businesses/:id/reception. The actions are desk (slot and phone), admit (single-use ticket), cancel (booking), and staff (phone and level manager/reception/remove). Staff accounts need the business role. Admission opens 15 minutes before start and closes at the end. Capture or upload a QR image in reception, or enter the ticket UUID. Keep ticket values private. Desk reservations acknowledge local collection, with returns handled by the club.

BUSINESS_COMMISSION_BPS is the server-side commission in basis points (0 by default, 500 means 5%). The amount is rounded to rials at first checkout and retained on retries. The wallet is a projection of the gateway ledger. The owner requests payout per completed payment via POST /api/v1/business/payments/:id/request. Finance records a settlement or refund receipt after the external transfer. No funds move through these two actions. Apply 012-reception.sql before restarting the backend.
