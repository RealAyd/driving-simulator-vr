# The owner's review standard for every route (11 December 2026)

From the owner's review of Chadderton. Every new route meets this before it is reported as done.

1. **Evidence.** Search for, and record in the centre's ROUTES.md what each shows: routepov.com/centres/<name>
   (GPS traces of real tests: count the roads), fskdriving.co.uk/test-routes/<name>, and YouTube test-route videos
   for the centre (title, roads, timestamps; say plainly if a source cannot be read). Roads that come up most in
   reported tests belong in the routes.
2. **Start and finish.** Settle where the cars leave and come back (satellite imagery, the OpenStreetMap site,
   instructor footage), not only the postcode pin. Give the departure and return points with coordinates.
3. **Real layout.** Slip roads and other arms that change the learner's decision, lane or exit count are on the map
   (osm-patches.json if needed) but never driven by the route. Roundabout exits are counted as on the real road.
4. **Examiner wording.** Every instruction matches the real road layout ("take the second exit", not "straight
   ahead" because the simulator left out an arm).
5. **Exactly eight assessed decisions** per route, with the challenge coverage rules (ROUTE_TEMPLATE_RULES
   section 4, `tools/centres/check_route.mjs`).
6. **Shared roads** between a centre's routes are fine in opposite directions only when the decisions there are
   meaningfully different. Say how in ROUTES.md.
7. **Evidence bar (the owner's decision, 12 December 2026).** At least **50% of the length** on confirmed or likely
   roads, at least **2 of 8 challenges** at junctions a source names, and a varied mix of challenge types, rotated across the centre's routes: for example two mini-roundabouts, two
   junctions (emerging or turning), one or two main roundabouts, and a pull-up where there is a place for one. `tools/centres/check_route.mjs` reports either as
   NOT MET (routes built before then get a BELOW THE NEW BAR warning). Do not report a route as done below the bar:
   assess the sources in point 1 first; if still short, say exactly why and leave the decision to the owner. Then
   regenerate what learners see: `node tools/centres/check_route.mjs --all --json src/decision/routeEvidence.json`.
8. **Route map.** A PNG per route (OpenStreetMap roads, the route line, the eight challenges numbered) at
   `content/sources/pass2/<slug>/<slug>-route-N.png`, as for Chadderton.
9. **Report** per route: the map path, each challenge with type and lat/lon, the evidence for each, the departure
   and return points, new examiner sentences word for word, and the validation results with counts.
