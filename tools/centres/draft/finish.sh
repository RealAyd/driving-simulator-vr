#!/bin/bash
# finish.sh <slug> <build-dir> : route map PNG, and the route's entry merged into src/decision/routeEvidence.json
set -e
slug=$1; B=$2
# Run from the repository root. T is this folder.
T=$(cd "$(dirname "$0")" && pwd)
node $T/probe.mjs plan $B/spec.json $B/final-dump.json 2>&1 | grep -E "^length" || true
mkdir -p content/sources/pass2/$slug
python3 -I -c "
import json;o=json.load(open('$B/spec.out.json'));json.dump(o['marks'],open('$B/marks.json','w'))"
python3 -I $T/draw.py $B/final-dump.json content/sources/pass2/$slug/$slug-route-1.png 0 0 0 2>/dev/null || true
python3 -I - <<PY
import json,subprocess,sys
d=json.load(open('$B/final-dump.json'))
px=[p[0] for p in d['path']];pz=[p[1] for p in d['path']]
cx=(min(px)+max(px))/2;cz=(min(pz)+max(pz))/2;half=max(max(px)-min(px),max(pz)-min(pz))/2+120
subprocess.run([sys.executable,'-I','$T/draw.py','$B/final-dump.json','content/sources/pass2/$slug/$slug-route-1.png',str(cx),str(cz),str(half),'$B/marks.json'],check=True)
PY
node tools/centres/check_route.mjs $slug-1 --json $B/ev-entry.json 2>&1 | grep -vE "WebSocket" | tail -24
python3 -I - <<PY
import json
p='src/decision/routeEvidence.json';a=json.load(open(p));b=json.load(open('$B/ev-entry.json'))
a.update(b);json.dump(a,open(p,'w'),indent=1);open(p,'a').write('\n');print('routeEvidence.json:',list(b))
PY
python3 -I $T/table.py $B/spec.out.json
