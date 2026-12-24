#!/usr/bin/env python3
"""When each scenario's road users arrive: what `tests/unit/arrivals.test.ts` measured, and those too early or too late.

    python3 -I tools/centres/arrivals.py <file> [<file> ...] [--all]

A road user is a person, or traffic coming towards the car, from behind, from the side, or in front, by where it is and
which way it goes when the question comes. The limits are in LIMITS: how long the car may stand waiting for it, and how
soon after the question it is in the car's way (so there is something to decide, and time to decide it)."""
import collections, json, sys

LIMITS = {
    'stood': 7.0,        # s standing at its stopping point before the first question there
    'between': 11.0,     # s from an answer to the next question at the same place (the road user going by)
    'go': 3.0,           # s from "go" until the car is moving
    'past': 5.0,         # m past its point, on the move, when the question came
    'reach': (.6, 9.0),  # s until the road user the car should wait for is in its way
}


def role(u):
    ahead, turned, right = u['ahead'], abs(u['going']), abs(u['right'])
    if u['kind'] == 'pedestrian':
        return 'person'
    if ahead < -3 and turned < 60 and right < 8:
        return 'behind'
    if ahead >= -3 and turned > 130:
        return 'oncoming'
    if ahead >= -3 and turned < 50 and right < 5:
        return 'in front'
    return 'side'


def load(files):
    routes = collections.defaultdict(list)
    for f in files:
        for line in open(f):
            r = json.loads(line)
            routes[r['route']].append(r)
    for rows in routes.values():
        rows.sort(key=lambda r: r['t'])
        for i, r in enumerate(rows):
            before = rows[i - 1] if i else None
            r['since'] = round(r['t'] - before['t'], 1) if before else None
            # The same stop as the question before: the wait is counted from that answer.
            r['again'] = bool(before and before['challenge'] == r['challenge'] and r['pause'] == 'stop' and before['pause'] == 'stop')
            for u in r['users']:
                u['role'] = role(u)
    return routes


def problems(r):
    out = []
    if r['pause'] == 'stop':
        if r['again']:
            if r['since'] > LIMITS['between']:
                out.append(('long between', r['since']))
        elif r['waited'] > LIMITS['stood']:
            out.append(('stood waiting', r['waited']))
    elif r['late'] > LIMITS['past']:
        out.append(('past its point', r['late']))
    if r['safe'] == 'go' and r['after'] > LIMITS['go']:
        out.append(('slow to go', r['after']))
    # Other traffic in the junction, coming towards the car (measured with TRAFFIC=).
    if r.get('junction'):
        out.append(('other traffic in the junction', len(r['junction'])))
    # Told to wait at the line, for someone standing in the way, who has gone already.
    if r['safe'] == 'wait' and r['pause'] == 'stop' and not r['when'] and r['users'] and all(u['started'] and u['reach'] is None for u in r['users']):
        out.append(('nobody there to wait for', r['waited']))
    if r['safe'] == 'wait' and not r['passed']:
        for u in r['users']:
            if u['id'] != r['when'] or u['reach'] is None:
                continue
            low, high = LIMITS['reach']
            if u['reach'] < low and u['role'] != 'person':
                out.append((f"{u['role']} too soon", u['reach']))
            elif u['reach'] > high:
                out.append((f"{u['role']} too late", u['reach']))
    return out


def main(argv):
    show = '--all' in argv
    routes = load([a for a in argv if not a.startswith('--')])
    rows = [r for v in routes.values() for r in v]
    print(len(routes), 'routes,', len(rows), 'questions')
    found = collections.defaultdict(list)
    for r in rows:
        for what, n in problems(r):
            found[what].append((n, r))
    for what, list_ in sorted(found.items(), key=lambda x: -len(x[1])):
        list_.sort(key=lambda x: -x[0] if 'soon' not in what else x[0])
        print(f'\n{what}: {len(list_)}')
        for n, r in list_ if show else list_[:12]:
            who = next((u for u in r['users'] if u['id'] == r['when']), None)
            at = f"{who['id']} {who['ahead']:.0f} m ahead, {who['right']:.0f} m right, {who['mps']} m/s" if who else ''
            print(f"  {n:6} {r['route']:26} {r['challenge']}/{r['stage']}: {r['title']}  {at}")
    busy = [r['busy'] for r in rows if 'busy' in r]
    if busy:
        print('\nIn view when a question comes (10%, middle, 90%):')
        for k in busy[0]:
            v = sorted(b[k] for b in busy)
            print(f'  {k}:', v[len(v) // 10], v[len(v) // 2], v[len(v) * 9 // 10])


if __name__ == '__main__':
    main(sys.argv[1:])
