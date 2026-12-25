#!/usr/bin/env python3
"""Moves where the learner's car sets a road user going: python3 -I tools/centres/finish/starts_at.py <file of JSON lines>
(tools/centres/finish/further_back.mjs writes them: route, actor, challenge, at, was)."""
import glob, json, os, re, sys

ROUTES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/decision/routes')
files = {f: open(f).read() for f in glob.glob(ROUTES + '/*.ts')}
where = {m[1]: f for f, t in files.items() if (m := re.search(r'''^\s*"?id"?:\s*['"]([a-z0-9-]+-\d+)['"],''', t, re.M))}
done, missed = 0, []
for r in (json.loads(line) for name in sys.argv[1:] for line in open(name)):
    f = where.get(r['route'])
    was = re.compile(r'''(\{\s*"?actor"?:\s*['"]''' + re.escape(r['actor']) + r'''['"],\s*"?at"?:\s*p\()\s*(-?[\d.]+),\s*(-?[\d.]+)(\))''')
    # (In `starts`, not in a moment's `when`: those are followed by a delay.)
    hits = [m for m in was.finditer(files.get(f, '')) if re.match(r'''\s*,\s*"?delay"?''', files[f][m.end():])
            and abs(float(m[2]) - r['was'][0]) < .06 and abs(float(m[3]) - r['was'][1]) < .06] if r.get('was') else []
    if len(hits) != 1:
        missed.append(f"{r['route']}@{r['actor']} ({len(hits)})")
        continue
    m = hits[0]
    # (At once: `at` is worked out for no delay.)
    rest = re.sub(r'''^(\s*,\s*"?delay"?:\s*)[\d.]+''', r'\g<1>0', files[f][m.end():])
    files[f] = files[f][:m.start()] + f"{m[1]}{r['at'][0]:g},{r['at'][1]:g}{m[4]}" + rest
    open(f, 'w').write(files[f])
    done += 1
print('put in', done, 'not found', missed)
