# Pictures to judge the light and weather by

The same eight places (`places.json`) in the five conditions, from behind the car and from the driver's seat, with the same traffic each time: pictures taken before a change and after it can be laid side by side.

```sh
npm run build && npx vite preview --config sim/vite.config.ts --port 4173 --strictPort   # in another terminal
export NODE_PATH=$(npm root -g)
node tools/looks/take.cjs <folder>                                # all of them: about 4 minutes in three processes (--only)
node tools/looks/take.cjs <folder> --only=shops --conditions=rain # some of them
node tools/looks/take.cjs <folder> --quality=phone                # as a phone draws them
node tools/looks/take.cjs <folder> --scan=bala-1                  # small pictures along a route, to choose a place from
python3 tools/looks/measure.py <before> <after>                   # the colours of known surfaces (points.json), in numbers
```

The learner's car: `--only=industrial --conditions=day --views=behind --yaw=-80` shows its sunlit side, which must stay the owner's blue (about `#388bcc` at the door in these pictures).

Shadows are on (`?shadows=1`): they are off by themselves without a graphics card. Needs Playwright with its Chromium, or `PW_CHROMIUM=/path/to/chromium`.
