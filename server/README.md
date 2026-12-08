# Accounts and payments service

Node 22. `npm run build:server`, then `npm run start:server` (listens on `$PORT`; health check `GET /healthz`).
Local development with fakes (no real email, sign-in or payments): `npm run dev:server`.
Tests: `npx vitest run server/test`. Add `MONGO_TESTS=1` to also run the concurrency tests against a real MongoDB
(downloaded once, about 80 MB).

## Packs (`packs.json`)

| Pack | Price | Grants |
|---|---:|---|
| Starter Pass | £2.99 | 3 sessions (any kind of drive); once per account |
| VR 5 | £9.99 | 5 sessions (any kind of drive) |
| VR 15 | £24.99 | 15 sessions |
| VR 35 | £49.99 | 35 sessions |

Each pack lists its Stripe Payment Link per mode (`links.test`, `links.live`). Changing this file never changes an
existing account: balances and ledger entries are kept as recorded (the ledger stores what was granted, not a
reference to the pack).

## How access is granted and used

- **Only the verified webhook grants anything.** `POST /api/stripe/webhook` checks Stripe's signature; the browser
  returning to `?checkout=done` only makes the app re-read the balance.
- **Which pack:** the Checkout Session's `payment_link` id is looked up with Stripe and its address matched to
  `packs.json`. Prices, session counts and pack ids from the browser are never used. A link that is not listed is
  flagged (`payment-unknown-pack`) and grants nothing, unless its Stripe metadata says `sessions` (general sessions only).
- **Which account:** `client_reference_id`, put on the link by the server (`POST /api/checkout` builds the address for
  the signed-in account), else the payer's email if it matches an account; otherwise flagged (`payment-no-account`).
- **Delayed payments:** `checkout.session.completed` with `payment_status: unpaid` grants nothing;
  `async_payment_succeeded` grants; `async_payment_failed` grants nothing.
- **Promotion codes:** a 100% code (`no_payment_required`) grants the pack, recorded as `promo` with no money; it does
  not count as the paying that rewards a referrer.
- **Idempotency:** every ledger entry has a unique idempotency key (`checkout:<session>`, `checkout:<session>:<pot>`,
  `drive:<id>`, `refund:<charge>`, ...), enforced by a unique index; the balance moves only when the entry is new.
  Replayed or simultaneous deliveries grant once; a delivery that stopped part-way completes on Stripe's retry.
- **Drives:** a session is used when a drive is **completed** (`POST /api/drives/:id/completed`: a mock test or lesson
  driven to its end, a free drive driven its full 1 minute 30 seconds), never when it starts; one that ends early, is left part-way
  or fails to load uses nothing. Starting needs something to use (a session, or a Starter Pass drive left from the old
  pass). On completion, an old Starter Pass drive of that kind is used first, then a general session, then any old
  Starter Pass drive; the ledger entry (`drive:<id>`) is unique, so a drive is paid once. Two drives on one last
  session, both completed, take the balance below zero (drives stop until topped up; flagged
  `completed-without-session`). The server decides the kind of drive from the scenario (`*-lesson`, `*-mock-test`,
  otherwise a free drive), not from what the browser calls it. Drives paid at the start under the old rule (no
  `due`) still get their session back if they fail to load within 15 minutes (at most 3 a day).

## Starter Pass: once per account

- The app does not offer it once bought, and `POST /api/checkout` refuses it (`409 starter-bought`).
- The Payment Link itself is public, so it can still be paid twice (another tab, a shared link). The first checkout to
  claim the account's Starter (an atomic `claimStarter`) is granted. Any other Starter payment for that account
  **grants nothing and is refunded in full automatically** (Stripe refund, reason `duplicate`, idempotency key per
  payment), and the account history says so. The later `charge.refunded` webhook only records the money.
- If Stripe refuses that refund (for example a restricted key without the Refunds permission) the payment is flagged
  `starter-duplicate-refund-needed` with the account, payment intent and amount.
  **Reconciliation:** refund that payment intent by hand in the Stripe dashboard; the webhook then records it.
- The staging Stripe key therefore needs Refunds write permission, in addition to reading Payment Links.

## Refunds and disputes

- **Full refund of a sessions pack:** its sessions are taken back even if spent; the balance can go below zero, and
  nothing more can be started until it is topped up.
- **Full refund of a Starter Pass:** the same (its three sessions are taken back). An old Starter Pass's unused
  allowances are taken back; one already used stays used and is flagged (`refund-after-use`).
- **Partial refunds** (a goodwill gesture, a missed promotion code): the money is recorded and the sessions stay.
  Under £5 in all on one payment, that is all. From £5, it is also flagged (`partial-refund`) for a person to decide
  whether to remove sessions (by hand, with an adjustment).
- **Disputes:** flagged (`dispute`); access is not changed automatically.

Flags are in the `flags` collection for review.

## Referrals

Invite a friend, both get 2 free drives (`REFERRAL_SESSIONS` in `src/service.ts`). A new account arriving through
`?ref=CODE` gets 2 general sessions, once per person (email aliases count as one person). The inviter gets 2 sessions
once that friend completes a drive (once per friend), up to 10 sessions from invites in any 30 days
(`REFERRAL_CAP_30_DAYS`; over it, the friend's next completed drive tries again). Paying earns the inviter nothing more.

## Admin hub (`/admin.html`)

For the accounts in `ADMIN_EMAILS` (comma-separated, matched against the account's verified email). Everyone else gets
403. The hub needs a sign-in from the last 12 hours (an older cookie still works for driving, but the hub asks to sign
in again). Changes are accepted only from this site's own page.

- **Overview:** accounts (new in 7 and 30 days), paying customers, money paid and refunded (from the ledger), drives in
  the last 30 days by kind, how many were completed (a route finished, a lesson done, a free drive driven its
  full 1 minute 30 seconds) and how the rest ended (exited, crashed, left the route, out of time), how many failed to load, sessions held
  by customers, open flags.
- **Visitors:** the app's own visit records (`src/app/visits.ts` → `POST /api/visits`, summed up in `analytics.ts`):
  people a day (new, from the home screen, signed in), where visits come from (campaign `utm_source`/`src`, the
  linking site, invite links, the home screen, direct) and how those visits went, how long people stay, the screens
  they see and leave from, screen-to-screen paths, buttons pressed, the way to a completed drive and where people drop
  off, coming back, devices, campaigns and countries. A random device id, no IP address, nothing typed; none for
  browsers sending Global Privacy Control or Do Not Track, or turned off on the Cookies page. Kept 400 days.
- **Customers:** search by part of the email, a referral code or an account id; each customer's full ledger and
  recent drives.
- **Adjust sessions:** add or remove general sessions or one Starter Pass pot, with a reason. It is a new `adjustment`
  entry in the ledger carrying the admin's email (`by`); entries are never edited. A removal cannot take a balance
  below zero. Each submission carries a request id, so a double click records once.
- **Payments:** purchases, promotion-code checkouts, refunds and duplicate Starter Passes in a date range, with a CSV
  download (spreadsheet formulas in text cells are made plain).
- **Flags:** everything the service has set aside for a person (partial refunds of £5 or more, disputes, unmatched
  payments, refused invites, ...). Marking one resolved records who and a note.
- **Referrals:** each referrer, how many joined with their link, how many of those have paid, sessions earned.

API: `GET /api/admin/overview`, `GET /api/admin/customers?q=`, `GET /api/admin/customers/:id`,
`POST /api/admin/customers/:id/adjust {sessions, pot|null, reason, requestId}`,
`GET /api/admin/payments?from=YYYY-MM-DD&to=YYYY-MM-DD[&format=csv]`, `GET /api/admin/flags?state=open|resolved|all`,
`POST /api/admin/flags/:id/resolve {note}`, `GET /api/admin/referrals`, `GET /api/admin/visits?days=1..90`.

## Support (`/support.html`, and the hub's Support tab)

- **Asking:** anyone can send a request, signed in or not: contact email (where replies go), optional phone (stored
  in international form; a UK number starting 0 becomes +44), category, description and up to 5 screenshots (10 MB
  each; JPEG, PNG, WebP or HEIC, checked by their bytes, never by what the browser says). A hidden field catches
  bots; requests are rate-limited per address and per email.
- **References and links:** each request is `DP-0001`, `DP-0002`, … The customer's emails carry a link to that one
  request (a signature of its id with `SESSION_SECRET`), so they can read replies and answer without signing in.
  A request is tied to an account only when sent signed in (anyone could type an email address; replies still go
  only to that address).
- **Priority** from the category (Highest: refund request; High: paid but cannot get in, sessions missing, a payment
  or drive failed; Normal: bugs, questions, complaints; Lower: suggestions). An admin can change it; every change is
  logged on the request.
- **States:** Awaiting admin (new, or the customer replied) → In progress (acknowledged) / Awaiting customer
  (answered) → Resolved. A reply to a resolved request reopens it.
- **Response timer:** 5 minutes from the request (or the first customer reply after an answer). An admin reply or
  **Acknowledge** stops it; opening the request or an internal note does not. When it passes, the request is marked
  overdue and a reminder is sent, again every `SUPPORT_REMINDER_MINUTES` (30) until acknowledged. A worker in the
  server does this every 20 seconds, with or without anyone in the hub; with several servers each reminder is
  claimed once.
- **Delivery:** every email and alert goes through `notification_outbox` and is retried after 1, 5, 15 and 60
  minutes, then shown in the hub as not sent, with Retry now. The request and its messages are saved first, so a
  failed email never loses one.
- **Who is told:** new requests, customer replies and reminders go to `SUPPORT_INBOX` (default `EMAIL_REPLY_TO`).
  Phone alerts are optional: set `SUPPORT_PUSH_URL` to a private ntfy topic URL (e.g. `https://ntfy.sh/<long random
  name>`, kept as a secret) and install the ntfy app; Highest and High arrive as urgent alerts.
- **Privacy:** internal notes and logged changes are never shown to the customer; screenshots are served only to the
  request's customer and admins, as images (never as pages).

## Free try (no sign-up)

Each device can complete **one lesson, one mock test and one free drive** without an account (`TRIAL_EACH`
in `src/store.ts`; one is used when a drive is completed). The try is held by the server (`trials`), named in an HttpOnly signed cookie (`dp_trial`, a
year). New tries are limited to 30 a day per address (clearing cookies does not give unlimited drives; many phones
share one address). Signed in, an account's sessions are used first; with none left, the device's free try. Admins (`ADMIN_EMAILS`) drive without sessions or tries.

Sign-in first (`SIGN_IN_FIRST=1`; on by default when `APP_BASE_URL` is `https://staging.drivingpractice.live`, `0` turns it
off): signed out, no drive starts (`/api/drives` answers 401) and no free try is offered; signed in, as above.

## Practical Premium (Release 2: off, against a mocked Practical)

Off unless `PRACTICAL_PREMIUM=1`. Local fakes (`DP_DEV_FAKES=1`) use the mocked Practical. The live Practical
client (`src/practicalClient.ts`) follows the draft contract (RealAyd/Driving-Practice,
`docs/RELEASE2-SIMULATOR-PRACTICAL-API-CONTRACT.md`; Practical built its side). Outside
local fakes it is allowed **on staging and production** (never against Practical staging from production; any
other copy refused), and only with every credential set in the Hostless app's settings:
`PRACTICAL_API_BASE` (https), `PRACTICAL_CLIENT_ID`, `PRACTICAL_PREMIUM_TOKEN` (scope simulator.premium.read),
and optionally `PRACTICAL_DEMAND_TOKEN` (scope simulator.centre-demand.read) and `PRACTICAL_NOTICE_SECRET` (change
notices are left out for now, the owner's decision; unset, they are refused). Practical's side: RealAyd/Driving-Practice
`feature/simulator-premium-integration`, `docs/RELEASE2-PRACTICAL-SIMULATOR-INTEGRATION.md`. A link whose learner
withdrew consent at Practical (404 "Not linked") ends here too; Practical switched off (404 "Not found") is not
confirmed, and the learner is asked.  Credentials go only in the
Authorization header and never appear in an error. Practical must allowlist the redirect `<APP_BASE_URL>/?practical=done`. With it off, nothing below exists and every drive is
as before. `src/practical.ts` holds the provisional contract and the mock; `src/premium.ts` the rules;
`src/premiumStore.ts` the records.

- **Results for Practical's readiness score** (`src/simResults.ts`; off unless `PRACTICAL_RESULTS=1` as well, set in
  the Hostless app's settings): each finished drive of a linked learner is queued once, under the drive's id, in
  `practical_results` and sent server to server (`POST /api/integrations/simulator/results`, the Premium credential).
  Mock tests go as tests (an Easy one as practice), drills with their `/practice/<focus>`, Scenarios runs as practice
  (an unsafe decision is serious, never dangerous); free drives are not sent; abandoned drives go as not completed.
  Retried after 1, 5 and 30 minutes, then 2, 6 and 12 hours, given up after 10 tries; a payload Practical refuses
  (400/422) is not retried; 404 "Not linked" ends the link here. The admin hub's Practical Premium report counts them
  by state. Practical's side: RealAyd/Driving-Practice `docs/SIMULATOR-RESULTS-API.md`.
- **Linking** (`POST /api/practical/link`, then `/api/practical/link/finish {state, code}`): a one-time state and a PKCE
  challenge for Practical's sign-in; the code comes back and is exchanged server to server for the verified Practical
  account. The only way accounts are linked: no email is matched. One Practical account to one simulator account.
  `POST /api/practical/unlink` ends it.
- **At launch** (`POST /api/drives`): Practical is asked afresh and its answer checked field by field. Only an active
  learner Premium counts (never an instructor's access), answered within the last minute, whose `expiry` is
  `{kind:'at'}` still ahead or `{kind:'never'}` (verified with no end: a manual grant, a lifetime purchase, legacy
  unlimited). `{kind:'unknown'}`, a bare null, an unknown status or a stale answer never open anything. Practical
  resolves an account's independent grants (web, native, manual, legacy) into that one answer, so an expired purchase
  beside a still-valid grant is still Premium. Confirmed: the drive is `paidFrom: 'premium'`, with the check that allowed it,
  and uses nothing, also if Premium lapses during it; a failed load gives nothing back. Not confirmed because Practical
  could not be asked: `409 premium-unconfirmed`, nothing granted, no grace period; the app asks, then sends
  `useSession: true` to use a session instead. A Stripe pass drives on as today.
- **Premium first** (`PRACTICAL_PREMIUM_FIRST`, scenario ids): `403 premium-first` without confirmed Premium, whatever
  is bought; `PRACTICAL_CHALLENGES_GA=1` opens them to everyone (the owner's switch).
- **Notices** (`POST /api/practical/notice`, `{eventId, practicalAccountId}`): signed with `PRACTICAL_NOTICE_SECRET`
  over `<timestamp>.<raw body>` (`X-DP-Timestamp`, `X-DP-Signature`), within 5 minutes, each `eventId` once; each starts
  a fresh check and grants nothing.
- **Records:** `practical_links`, `practical_link_states` (expire after 10 minutes), `practical_notice_events` (seen
  notices, kept 10 minutes) and `entitlement_checks` (append-only). Accounts, balances, allowances, passes, subscriptions and the ledger are never changed.
- **Test-centre requests** (`GET /api/admin/centre-demand`, admins; the hub's Test centre requests tab): centre, area,
  count, Premium count, first and latest day only; every centre from 1 request; Premium-requested first, then most
  requested; nobody who asked.
- **Admin hub counts:** accounts linked, checks by result, and Premium drives counted from the drives recorded
  (`paidFrom: 'premium'`), not from checks (a confirmed check can end in no drive).
- Tests: `npx vitest run server/test/premium.test.ts server/test/practicalClient.test.ts` (the second against a
  fake Practical on this machine; `MONGO_TESTS=1` adds the MongoDB uniqueness checks).
