# Reliability

## The outage of 2 December 2026

The production database `dp-sim-production` went to SLEEPING on Hostless. The server stayed up and logged
"Database not reached (attempt N)" every 30 seconds; `/api/config` answered `503 {"error":"starting"}`, and the app,
reading that answer as its config, crashed with `undefined is not an object (evaluating 'this.config?.packs.find')`.
Two restarts did not help. Hostless restored the database at 21:25 UTC. Nobody was alerted.

Times: outside monitoring saw the API answer "starting" from 14:34 UTC (the minutes after a production deploy);
Hostless showed the database SLEEPING at about 17:40 UTC. Accounts were back at 21:25 UTC.

## What is in place now

- **The app never runs on a half-read config.** `Access.untilReady` (src/access/access.ts) takes the config and the
  account only from proper 200 answers. Otherwise the learner sees "The simulator is starting up. Try again in a
  moment." with Retry; it asks again every 4 seconds and carries on by itself. Starting a drive while the service is
  down shows the same screen.
- **No raw error on screen.** An unexpected error shows "Something went wrong. Reload to try again."; what it was goes
  to the console.
- **`GET /api/health`** answers `200 {"ok":true,"db":true}` only while the database answers a ping, and
  `503 {"ok":false,"db":false}` otherwise. For the Practical app and monitoring. (`/healthz` is the host's own
  check: 200 whenever the server process runs, with `ready:false` while the database is not reached.)
- **The database is watched while the server runs** (server/src/health.ts): pinged every 15 seconds. Two failed
  pings in a row and the API answers "starting" until it is back, instead of failing request by request.
- **An alert.** Unreachable for 3 minutes: one email, and one more when it is back. Sent to `ALERT_EMAILS`
  (comma-separated; a Hostless app setting), or else to `ADMIN_EMAILS`, or else to the support inbox. It goes through
  Resend, which does not need the database.
- **Outage credit.** Admin hub, Customers tab: give the start and end of an outage (UTC), Preview lists every pass
  that was running and the minutes it lost, and "Give the time back" extends each one, once per outage, recorded in
  the ledger. Lifetime passes and passes first bought after the outage are left alone. Run only on the owner's say.

## Still open: why a production database slept

Not answered yet: it needs Hostless (their support, or the app's settings), which this repository's agents cannot
reach. To record here once known:

1. Why `dp-sim-production`'s database went to SLEEPING (an idle timer on its plan, a limit reached, or a fault).
2. The setting or plan that stops a production database sleeping, and confirmation that it is applied.
3. Whether staging's database can sleep the same way (staging answering slowly after idle is acceptable; production is not).
