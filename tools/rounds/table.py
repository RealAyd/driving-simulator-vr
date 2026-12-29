"""A round on the bench (blind-55.txt, three patterns: KINDS, else p52 p61 p77) in short, and beside another one.
  python3 table.py <folder>/rows.jsonl [<the other's short table, as this prints it, or its rows.jsonl>]
A line for each set, numbered as in blind-55.txt; each drive: longest stand s/closest m/drive s, *n: stands of 20 s or more, !: red.
With another: only the sets whose drives differ (without > with), then both in sums. What a rule brings and takes away is for whoever reads it."""
import json,math,os,re,sys
P=os.environ.get('KINDS','p52 p61 p77').split();SETS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'blind-55.txt')).read().split()
f=lambda x:('%g'%x).lstrip('0') or '0'
def short(r):
    n=sum(x['s']>=20 for x in r['stands']);return f"{r['stand']:g}/{f(r['closest'])}/{round(r['seconds'])}"+(f'*{n}' if n else '')+('!' if r['red'] else '')
def joined(st):
    # Stands within 10 m and 15 s of each other are one: how long each lasted in all.
    g=[]
    for s in st:
        w=g[-1][-1] if g else None
        if w and math.dist((s['x'],s['z']),(w['x'],w['z']))<=10 and s['t']-w['t']-w['s']<=15:g[-1].append(s)
        else:g.append([s])
    return [(round(sum(x['s'] for x in q),1),q[0]) for q in g]
def load(p):
    lines=[l for l in open(p) if l.strip()]
    if lines[0].startswith('{'):
        R={(r['set'],r['pattern']):r for r in map(json.loads,lines)};return {k:short(r) for k,r in R.items()},R
    return {(SETS[int(m[1])-1],p):c for l in lines if (m:=re.match(r'(\d+) (\S+) (\S+) (\S+)\s*$',l)) for p,c in zip(P,m.groups()[1:])},None
def sums(T,R,keys):
    v=[re.match(r'([\d.]+)/([\d.]+)/(\d+)(?:\*(\d+))?(!?)',T[k]) for k in keys];n=len(v) or 1
    s=f"{len(v)} drives: {sum(m[5]=='!' for m in v)} red; longest stand {sum(float(m[1]) for m in v)/n:.1f} s on average, 40 s or more in {sum(float(m[1])>=40 for m in v)}; {sum(int(m[4] or 0) for m in v)} stands of 20 s or more; {sum(float(m[2])<.5 for m in v)} nearer than .5 m, {sum(float(m[2])<.4 for m in v)} than .4 m; {sum(int(m[3]) for m in v)/n:.0f} s a drive"
    if R:
        i=[x for k in keys for x in R[k]['into']];s+=f"; touches in {sum(bool(R[k]['met']) for k in keys)}; into parked cars {len(i)}, over .3 m {sum(x['m']>.3 for x in i)}; taken away nearer than 30 m {sum(g['taken'] and g['off']<30 for k in keys for g in R[k]['gone'])}"
        j=[R[k].get('jolts') for k in keys];s+=f"; joined stands over 60 s {sum(l>60 for k in keys for l,_ in joined(R[k]['stands']))}; one-step stops over 3 m/s "+(str(sum(map(len,j))) if None not in j else 'not counted (rows of an older round.sh)')
    return s
A,RA=load(sys.argv[1]);B,RB=load(sys.argv[2]) if len(sys.argv)>2 else ({},None)
both=[(s,p) for s in SETS for p in P if (s,p) in A and (not B or (s,p) in B)]
if not B:
    for i,s in enumerate(SETS,1):print(i,*(A.get((s,p),'-') for p in P))
else:
    print('without:',sums(B,RB,both));print('with:   ',sums(A,RA,both));same=[k for k in both if A[k]==B[k]];print(len(same),'drives the same in both');print('the others:')
    for k in both:
        if A[k]!=B[k]:print(*k,B[k],'>',A[k])
for k in both:
    if RA and RA[k]['red']:print('RED',*k,' || '.join(RA[k]['red'])[:300])
for k in both:
    for l,q in joined(RA[k]['stands']) if RA else []:
        if l>60:print('STOOD',*k,f"{l:g} s in all from {q['t']:g} s at ({q['x']:g}, {q['z']:g})")
    for x in (RA[k].get('jolts') or []) if RA else []:print('JOLT',*k,f"{x['car']} {x['from']:g} to {x['to']:g} m/s at {x['t']:g} s ({x['x']:g}, {x['z']:g}), {x['off']:g} m off")
