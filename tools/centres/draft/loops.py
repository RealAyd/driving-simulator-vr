#!/usr/bin/env python3
"""loops.py <osm> <lat0> <lon0> <start x,z> <evidence.json> [min=1900] [max=4200] [secs=25] [avoid names,]
Random search of the map for loops from the centre, best share on traced roads first. x,z are scene metres round lat0,lon0.
Honours one-ways and turn restrictions, never turns back in the road, never drives a piece twice the same way."""
import sys,math,json,random,heapq,time,collections,xml.etree.ElementTree as E
osm,la,lo,st,ev=sys.argv[1:6];la,lo=float(la),float(lo);sx,sz=map(float,st.split(','))
mn,mx,secs=[float(a) for a in (sys.argv[6:9]+['1900','4200','25'][len(sys.argv[6:9]):])];avoid=set((sys.argv[9] if len(sys.argv)>9 else '').split(','))
d=json.load(open(ev));traced={p['name'] for p in d['places'] if p['kind']=='road'}
KX=111320*math.cos(la*math.pi/180);root=E.parse(osm).getroot()
N={n.get('id'):((float(n.get('lon'))-lo)*KX,-(float(n.get('lat'))-la)*111320) for n in root.iter('node')}
D={'trunk','primary','secondary','tertiary','unclassified','residential','living_street','trunk_link','primary_link','secondary_link','tertiary_link'}
W=[];use=collections.Counter()
for w in root.iter('way'):
    t={x.get('k'):x.get('v') for x in w.findall('tag')};h=t.get('highway')
    if h not in D and not(h=='service' and t.get('name')) or t.get('access') in('private','no') or t.get('name') in avoid:continue
    nd=[x.get('ref') for x in w.findall('nd')]
    if any(r not in N for r in nd):nd=[r for r in nd if r in N]
    if len(nd)<2:continue
    W.append((w.get('id'),t,nd));use.update(nd);use[nd[0]]+=1;use[nd[-1]]+=1
out=collections.defaultdict(list);edges=[]
for wid,t,nd in W:
    cut=[0]+[i for i in range(1,len(nd)-1) if use[nd[i]]>1]+[len(nd)-1]
    one=t.get('oneway') in('yes','-1') or t.get('junction')=='roundabout'
    nm=t.get('name') or t.get('ref') or ('rbt' if t.get('junction')=='roundabout' else h)
    for a,b in zip(cut,cut[1:]):
        p=[N[r] for r in nd[a:b+1]];L=sum(math.dist(u,v) for u,v in zip(p,p[1:]))
        for rev in ([False] if one and t.get('oneway')!='-1' else [True] if one else [False,True]):
            q=p[::-1] if rev else p;u,v=(nd[b],nd[a]) if rev else (nd[a],nd[b])
            e=dict(i=len(edges),k=(wid,a),u=u,v=v,L=L,p=q,n=nm,t=nm in traced,w=wid,r=t.get('junction')=='roundabout');edges.append(e);out[u].append(e)
no=set();only={}
for r in root.iter('relation'):
    t={x.get('k'):x.get('v') for x in r.findall('tag')}
    if t.get('type')!='restriction' or 'restriction' not in t:continue
    m={x.get('role'):x.get('ref') for x in r.findall('member')}
    if m.get('via') and m.get('from') and m.get('to'):
        (no.add((m['from'],m['via'],m['to'])) if t['restriction'].startswith('no_') else only.__setitem__((m['from'],m['via']),m['to']))
def ok(e,f):
    if e['k']==f['k'] and e['v']==f['u'] and e['i']!=f['i']:return False
    if (e['w'],e['v'],f['w']) in no:return False
    o=only.get((e['w'],e['v']));return o is None or o==f['w']
nx={e['i']:[f for f in out[e['v']] if ok(e,f)] for e in edges}
def dpt(e):return min(math.dist(q,(sx,sz)) for q in e['p'])
m0=min(dpt(e) for e in edges);starts=[e for e in edges if dpt(e)<m0+2];print('start on',{e['n'] for e in starts},'traced',sorted(traced))
def path(e0,goal,ban,pen):
    dist={e0['i']:0};pr={};h=[(0,e0['i'])]
    while h:
        c,i=heapq.heappop(h)
        if c>dist[i]:continue
        if i==goal and i in pr:
            o=[i]
            while True:
                i=pr[i];
                if i==e0['i']:break
                o.append(i)
            return o[::-1]
        for f in nx[i]:
            j=f['i']
            if j in ban and j!=goal:continue
            w=c+f['L']*(1 if f['t'] else pen)*(1.6 if f['k'] in keys else 1)+5
            if w<dist.get(j,1e18):dist[j]=w;pr[j]=i;heapq.heappush(h,(w,j))
T=[e for e in edges if min(math.dist(q,(sx,sz)) for q in e['p'])<mx*.45 and (e['t'] or random.random()<.15)]
best={};t0=time.time();random.seed(3)
while time.time()-t0<secs:
    e0=random.choice(starts);ways=random.sample(T,random.choice([1,2,2,3]));pen=random.choice([1.3,2,3.5]);seq=[e0['i']];keys={e0['k']};bad=False
    # (Back past the start: either way along the start's own piece.)
    for g in [w['i'] for w in ways]+[random.choice([s for s in starts])['i']]:
        q=path(edges[seq[-1]],g,set(seq),pen)
        if not q:bad=True;break
        seq+=q;keys|={edges[i]['k'] for i in q}
        if sum(edges[i]['L'] for i in seq)>mx*1.1:bad=True;break
    if bad or len(set(seq[:-1]))<len(seq)-1:continue
    es=[edges[i] for i in seq[:-1]];L=sum(e['L'] for e in es)
    if not mn<=L<=mx:continue
    sh=sum(e['L'] for e in es if e['t'])/L;tw=sum(e['L'] for e in es)-sum({e['k']:e['L'] for e in es}.values())
    sq=[]
    for e in es:
        n='o' if e['r'] else e['n']
        if not sq or sq[-1][0]!=n:sq.append([n,0])
        sq[-1][1]+=e['L']
    key=tuple(a for a,_ in sq);sc=sh-tw/L*.7-len([1 for a in sq])*.004
    if key not in best or best[key][0]<sc:best[key]=(sc,sh,L,tw,sq,es)
for sc,sh,L,tw,sq,es in sorted(best.values(),key=lambda b:-b[0])[:12]:
    pts=[]
    for e in es:
        if e['r'] or e['L']<45:continue
        h=e['L']/2;p=e['p']
        for a,b in zip(p,p[1:]):
            l=math.dist(a,b)
            if l>=h:pts.append((a[0]+(b[0]-a[0])*h/l,a[1]+(b[1]-a[1])*h/l));break
            h-=l
    print(f"\n{sh:.0%} {L:.0f} m, twice {tw:.0f}: "+' > '.join(f"{a} {l:.0f}" for a,l in sq)+'\n  '+';'.join(f"{x:.0f},{z:.0f}" for x,z in pts))
