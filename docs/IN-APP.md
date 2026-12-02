# Inside the Practical app

The Practical app opens the simulator full-screen in its own Simulator tab. What the simulator does there
(src/app/inApp.ts, the `in-app` styles in sim/index.html):

- **Built:** no pass shop, no prices, no offer banner, no refunds link, nothing that points at buying on the web. The
  paywall reads "Included in Premium" and "Get Premium in the Driving Practice app."
- **Built:** no "Link Practical account" box, no "Explore the app" panel, no VR button, phone-headset option, headset
  guide or "Try this drive in VR" prompt.
- **Built:** the free try is unchanged: free users see what they can try free.

## To agree with the Practical-app agent (not built: the link contract must not change without it)

1. **The marker.** The simulator accepts either today: the web view's user-agent containing `DrivingPracticeApp`
   (preferred: it cannot be lost or shared in a link), or `?app=practical` on the address (kept for the visit).
2. **Identity handover (no separate sign-in).** Proposal, reusing the existing exchange and entitlement calls:
   the app asks Practical's backend for a one-time handover code for the signed-in learner (short-lived, single use,
   bound to the simulator's client id), and opens `https://vr.drivingpractice.live/?app=practical&handover=<code>`.
   The simulator's server exchanges the code exactly as it exchanges a link code today, finds or creates the simulator
   account linked to that Practical account, sets its own session cookie, and removes the code from the address.
   Entitlement is then checked at each drive as now. Open points: whether Practical can issue such a code without the
   consent screen (the learner is already in its app), its lifetime, and what the simulator account's email is when
   Practical has none to share.
3. **The way back.** `?from=practical&back=<https address on drivingpractice.live>` shows "Back to Driving Practice"
   on the starting-up screen; inside a tab the app may prefer its own navigation and send neither.

## Still to do here

- Controls sized for phones in landscape with safe areas, tested on a mid-range Android phone in an in-app web view,
  with frame rate and load time reported (needs a real device).
