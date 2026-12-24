# Puts road users' ways into the route files: python3 -I tools/centres/finish/putways.py <file of JSON lines: route, actor, path>...
# (tests/unit/vehicleWays.test.ts writes them.) Points on a straight are thinned to one every 5 m.
import glob, json, math, os, re, sys

ROUTES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/decision/routes')


def thin(path):
    out = [path[0]]
    for i in range(1, len(path) - 1):
        (ax, az), (bx, bz), (cx, cz) = out[-1], path[i], path[i + 1]
        turn = abs((math.atan2(cz - bz, cx - bx) - math.atan2(bz - az, bx - ax) + math.pi) % (2 * math.pi) - math.pi)
        d = math.hypot(bx - ax, bz - az)
        if d >= 5 or turn > .05 and d >= 1.2:
            out.append(path[i])
    return out + [path[-1]]


files = {f: open(f).read() for f in glob.glob(ROUTES + '/*.ts')}
where = {}
for f, text in files.items():
    m = re.search(r'''^\s*"?id"?:\s*['"]([a-z0-9-]+-\d+)['"],''', text, re.M)
    if m:
        where[m[1]] = f
done, missed = 0, []
for r in (json.loads(line) for name in sys.argv[1:] for line in open(name)):
    f = where.get(r['route'])
    m = f and re.search(r'''\{\s*"?id"?:\s*['"]''' + re.escape(r['actor']) + r'''['"][^{}]*?"?path"?:\s*pts\((\w+)\)''', files[f], re.S)
    for g in (f.replace('.ts', 'Paths.ts'), f) if m else ():
        const = re.compile(r'(const ' + m[1] + r'\b[^=]*=\s*)(\[\s*\[.*?\]\s*\])(;)', re.S)
        if g in files and len(const.findall(files[g])) == 1:
            path = '[' + ','.join('[%g,%g]' % (x, z) for x, z in thin(r['path'])) + ']'
            files[g] = const.sub(lambda k: k[1] + path + k[3], files[g])
            open(g, 'w').write(files[g])
            done += 1
            break
    else:
        missed.append(r['route'] + '@' + r['actor'])
print('put in', done, 'not found', missed)
