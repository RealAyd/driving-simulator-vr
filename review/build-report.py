#!/usr/bin/env python3
"""Builds review/REPORT.md from review/centres/*.md and review/drives/*.log. Rerun as drive checks finish."""
import re,glob,os
R=os.path.dirname(os.path.abspath(__file__))
order=open(f'{R}/routes-order.txt').read().split()
def drive(rid):
    f=f'{R}/drives/{rid}.log'
    if not os.path.exists(f'{R}/drives/{rid}.done'): return 'running' if os.path.exists(f) else 'pending'
    t=open(f).read(); ms=re.findall(r'Tests\s+(.*)',t); m=ms[-1] if ms else None
    if 'No test files found' in t or not m: return 'no tests ran'
    return m.strip()
secs={}
for f in sorted(glob.glob(f'{R}/centres/*.md')):
    for s in re.split(r'(?m)^(?=## )',open(f).read()):
        m=re.match(r'## ([a-z-]+-\d+)',s)
        if m and not m.group(1).startswith('tolworth-london'): secs[m.group(1)]=s
out=['# Scenario review: centres not yet live, and new routes at live centres','',
'Branch reliability/starting-up, reviewed against commit 376488c (live). Read-only review: nothing changed, nothing committed.',
'Verdicts: OK; Minor (wording or small); Wrong (would teach or mark something incorrectly, or wrong place / impossible / unfair).',
'Per-scenario tables: review/centres/<centre>.md. Drive checks: `ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts`.','',
open(f'{R}/patterns.md').read() if os.path.exists(f'{R}/patterns.md') else '',
'## Summary','','| Route | OK | Minor | Wrong | Drive checks (6) |','|---|---|---|---|---|']
tot=[0,0,0]
for rid in order:
    s=secs.get(rid)
    if not s:
        out.append(f'| {rid} | - | - | - | {drive(rid)} (scenarios: reviewer 1) |'); continue
    m=re.search(r'Counts:\s*OK\s*(\d+),?\s*/?\s*Minor\s*(\d+),?\s*/?\s*Wrong\s*(\d+)',s)
    c=[int(x) for x in m.groups()] if m else [0,0,0]
    tot=[a+b for a,b in zip(tot,c)]
    out.append(f'| {rid} | {c[0]} | {c[1]} | {c[2]} | {drive(rid)} |')
out.append(f'| **Total** | {tot[0]} | {tot[1]} | {tot[2]} | |')
out+=['','## Every Wrong item','']
for rid in order:
    for line in (secs.get(rid) or '').splitlines():
        if re.search(r'\|\s*\**Wrong\**\s*\|',line):
            cells=[c.strip() for c in line.strip('|').split('|')]
            out.append(f'- **{rid}**, {cells[1]}: {cells[-1]}')
fails=[r for r in order if os.path.exists(f'{R}/drives/{r}.done') and not re.search(r'6 passed',drive(r))]
out+=['','## Drive check failures','']+([f'- {r}: {drive(r)} (log review/drives/{r}.log)' for r in fails] or ['None so far.'])
open(f'{R}/REPORT.md','w').write('\n'.join(out)+'\n')
print('\n'.join(out[-8:]))
