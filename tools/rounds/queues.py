"""Drives stuck in a queue, though no single stand is over the limit: python3 queues.py <folder>/rows.jsonl [more rows ...]
A line for each: how long the car was held within 100 m of one place, the stands there, and all it stood in the drive. Named are drives with
five stands of 20 s or more there, five minutes there (creeping on between stands counts, if it stood for half of it), or five minutes of long stands (20 s or more) in
all. And, as KNOT, two stands or more on one spot (3 m), together 60 s or more, each under the limit of 47. That is as near as rows come to the time lost, there being no drive without traffic to compare with."""
import json,math,sys
NEAR,LONG,MANY,MINUTES,BREAK=100,20,5,300,45
SPOT,LIMIT,TOLD=3,47,60
def worst(S):
    """The place the car was held at longest, from the first stand to the end of the last, every stand (3 s or more) near the first."""
    best=None
    for i,a in enumerate(S):
        G=[a]
        for b in S[i+1:]:
            # (On its way for longer than that between two stands, it has left and come back: Carmarthen 2.)
            if math.hypot(b['x']-a['x'],b['z']-a['z'])>NEAR or b['t']-G[-1]['t']-G[-1]['s']>BREAK:break
            G.append(b)
        w=(sum(x['s']>=LONG for x in G),G[-1]['t']+G[-1]['s']-a['t'],G)
        if best is None or (w[0]>=MANY,w[1])>(best[0]>=MANY,best[1]):best=w
    return best
def knot(S):
    """The longest wait on one spot in more than one stand."""
    best=None
    for i,a in enumerate(S):
        G=[a]
        for b in S[i+1:]:
            if math.hypot(b['x']-a['x'],b['z']-a['z'])>SPOT or b['t']-G[-1]['t']-G[-1]['s']>BREAK:break
            G.append(b)
        w=sum(x['s'] for x in G)
        if len(G)>1 and w>=TOLD and max(x['s'] for x in G)<LIMIT and (best is None or w>best[0]):best=w,G
    return best
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.strip()];named=0
for r in rows:
    S=r['stands'];w=worst(S)
    if not w:continue
    n,held,G=w;long=sum(x['s'] for x in S if x['s']>=LONG)
    k=knot(S);queue=not(n<MANY and (held<MINUTES or sum(x['s'] for x in G)<held/2) and long<MINUTES)
    if k and not queue:print(f"KNOT {r['set']} {r['pattern']} | {k[0]:.0f} s at ({k[1][0]['x']}, {k[1][0]['z']}) from {k[1][0]['t']:.0f} s, stands {' '.join(str(round(x['s'])) for x in k[1])}, held by {k[1][-1]['by'] or '-'}{' | RED' if r['red'] else ''}")
    named+=bool(k or queue)
    if not queue:continue
    a=G[0]
    print(f"QUEUE {r['set']} {r['pattern']} | {held:.0f} s within {NEAR} m of ({a['x']}, {a['z']}) from {a['t']:.0f} s, {n} stands of {LONG} s or more there: {' '.join(str(round(x['s'])) for x in G)} | long stands in all {long:.0f} s of {r['seconds']:.0f} s{' | RED' if r['red'] else ''}")
print(f"{named} of {len(rows)} drives named")
