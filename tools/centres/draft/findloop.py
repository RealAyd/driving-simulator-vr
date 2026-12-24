#!/usr/bin/env python3
"""findloop.py <osm> <lat> <lon> '<Road A>,<Road B>' [--start lat,lon] [--min 2800] [--max 5500] [--top 6] [--avoid 'Road,Road'] [--reach 2300] [--need 'Road'] [--json out.json] [--ringnames 1 (also name a roundabout's short unnamed pieces by road number)] [--nouturn 1 (no coming back out of a roundabout the way in)] [--ban 'Road A>Road B,...' turns the planner cannot make]
Searches the map for loops from the test centre and back: most length on the traced roads, with the widest mix of
junctions (lights, mini-roundabout, roundabout, crossings, right turns across traffic, emerging). Prints each loop's
length, share, roads with the turn on to each, junctions by distance, and through points for loops.mjs / gen.mjs
(scene metres round lat, lon: x east, z south). Respects one-way streets and turn bans; never turns round in the road."""
import sys,math,heapq,random,json,xml.etree.ElementTree as E
a=sys.argv[1:]
def opt(k,d=None):
    if k in a:
        i=a.index(k);v=a[i+1];del a[i:i+2];return v
    return d
start=opt('--start');MIN=float(opt('--min',2800));MAX=float(opt('--max',5500));TOP=int(opt('--top',6));AV={s.strip().lower() for s in opt('--avoid','').split(',') if s};REACH=float(opt('--reach',2300));NEED={s.strip().lower() for s in opt('--need','').split(',') if s};TRIES=int(opt('--tries',60000));SV=set(opt('--service','').split(','));RN=opt('--ringnames');NOU=opt('--nouturn');JS=opt('--json');BAN={tuple(q.strip().lower() for q in s.split('>')) for s in opt('--ban','').split(',') if s}
osm,lat0,lon0=a[0],float(a[1]),float(a[2]);TR={s.strip().lower() for s in a[3].split(',')}
KX=111320*math.cos(lat0*math.pi/180);XY=lambda la,lo:((lo-lon0)*KX,-(la-lat0)*111320)
root=E.parse(osm).getroot();P={};NT={}
for n in root.iter('node'):
    P[n.get('id')]=XY(float(n.get('lat')),float(n.get('lon')))
    t={x.get('k'):x.get('v') for x in n.findall('tag')}
    if t:NT[n.get('id')]=t
RANK={'trunk':5,'primary':5,'secondary':4,'tertiary':3,'unclassified':2,'residential':1,'living_street':0,'service':0}
ways={};use={}
for w in root.iter('way'):
    t={x.get('k'):x.get('v') for x in w.findall('tag')};h=(t.get('highway') or '').replace('_link','')
    if h not in RANK or (h=='service' and w.get('id') not in SV) or t.get('access') in('private','no') or t.get('motor_vehicle') in('private','no') or t.get('area')=='yes':continue
    r=[x.get('ref') for x in w.findall('nd') if x.get('ref') in P]
    if len(r)<2:continue
    ways[w.get('id')]=(r,t,h)
    for i in r:use[i]=use.get(i,0)+1
    use[r[0]]+=1;use[r[-1]]+=1
D=math.dist
edges=[];out={}
def add(ns,w,t,h):
    L=sum(D(P[x],P[y]) for x,y in zip(ns,ns[1:]));e=len(edges)
    edges.append(dict(n=ns,w=w,nm=t.get('name',''),ref=t.get('ref',''),L=L,h=h,ring=t.get('junction') in('roundabout','circular'),mph=t.get('maxspeed',''),surf=t.get('highway')));out.setdefault(ns[0],[]).append(e)
for wid,(r,t,h) in ways.items():
    ow=t.get('oneway');rb=t.get('junction') in('roundabout','circular');i=0
    for j in range(1,len(r)):
        if use[r[j]]>1 or j==len(r)-1:
            s=r[i:j+1];i=j
            if ow!='-1':add(s,wid,t,h)
            if ow=='-1' or not(ow in('yes','1','true') or rb):add(s[::-1],wid,t,h)
ban=set();only={}
for rel in root.iter('relation'):
    t={x.get('k'):x.get('v') for x in rel.findall('tag')}
    if t.get('type')!='restriction':continue
    m={}
    for x in rel.findall('member'):m.setdefault(x.get('role'),[]).append((x.get('type'),x.get('ref')))
    v=[r for ty,r in m.get('via',[]) if ty=='node'];k=t.get('restriction','')
    if not v or 'from' not in m or 'to' not in m:continue
    for _,f in m['from']:
        for _,o in m['to']:
            if k.startswith('no'):ban.add((f,v[0],o))
            elif k.startswith('only'):only[(f,v[0])]=o
hd=lambda p,q:math.degrees(math.atan2(q[0]-p[0],-(q[1]-p[1])))
def pin(e,back):  # a point about 12 m into the edge from its start / before its end
    n=edges[e]['n'] if not back else edges[e]['n'][::-1];s=0
    for x,y in zip(n,n[1:]):
        s+=D(P[x],P[y])
        if s>12:return P[y]
    return P[n[-1]]
def turn(e,f):
    v=P[edges[e]['n'][-1]];return (hd(v,pin(f,False))-hd(pin(e,True),v)+540)%360-180
inner={k:set(r[1:-1]) for k,(r,_,_) in ways.items()};wlen={k:sum(D(P[u],P[v]) for u,v in zip(r,r[1:])) for k,(r,_,_) in ways.items()}
nxt=[];tcost={}
for e,x in enumerate(edges):
    v=x['n'][-1];o=[]
    for f in out.get(v,[]):
        y=edges[f]
        if y['n'][1]==x['n'][-2] and y['w']==x['w'] or (y['n'][-1]==x['n'][0] and y['w']==x['w']):continue
        if (x['w'],v,y['w']) in ban:continue
        if (x['w'],v) in only and only[(x['w'],v)]!=y['w']:continue
        t=turn(e,f)
        if abs(t)>125:continue
        if abs(t)>30 and v in inner[x['w']] and v in inner[y['w']] and x['w']!=y['w']:continue  # the planner cannot turn at a crossing of two through ways
        if (x['nm'].lower(),y['nm'].lower()) in BAN:continue
        o.append(f)
    nxt.append(o)
traced=lambda e:edges[e]['nm'].lower() in TR
def cost(e):
    x=edges[e];c=x['L']*(1 if traced(e) or x['ring'] else 2.0)
    if x['nm'].lower() in AV:c+=5000
    if x['h'] in('living_street',):c*=2
    return c
C=[cost(e) for e in range(len(edges))]
sx,sz=XY(*map(float,start.split(','))) if start else (0,0)
def pd(e):
    n=edges[e]['n'];b=1e9
    for x,y in zip(n,n[1:]):
        p,q=P[x],P[y];dx,dz=q[0]-p[0],q[1]-p[1];l=dx*dx+dz*dz or 1e-9;t=max(0,min(1,((sx-p[0])*dx+(sz-p[1])*dz)/l));b=min(b,math.hypot(p[0]+dx*t-sx,p[1]+dz*t-sz))
    return b
near=sorted((pd(e),e) for e in range(len(edges)) if edges[e]['L']>5);d0=near[0][0];starts=[e for d,e in near if d<=d0+1.5][:4]
print('start roads:',[(edges[e]['nm'] or edges[e]['w'],round(d0)) for e in starts])
def tree(s):
    dist={s:0};pr={};q=[(0,s)]
    while q:
        d,e=heapq.heappop(q)
        if d>dist[e]:continue
        if d>12000:break
        for f in nxt[e]:
            nd=d+C[f]+(15 if abs(turn(e,f))>45 else 0)
            if nd<dist.get(f,1e18):dist[f]=nd;pr[f]=e;heapq.heappush(q,(nd,f))
    return dist,pr
cand=[e for e in range(len(edges)) if edges[e]['L']>15 and D(P[edges[e]['n'][0]],(sx,sz))<REACH and not edges[e]['ring']]
random.seed(1);tc=[e for e in cand if traced(e)];ot=[e for e in cand if not traced(e)]
random.shuffle(tc);random.shuffle(ot);anch=tc[:120]+ot[:60]
T={e:tree(e) for e in set(anch)|set(starts)}
memo={}
def seg(x,y):
    k=(x,y)
    if k in memo:return memo[k]
    d,pr=T[x];r=None
    if y in d and x!=y:
        r=[y]
        while r[-1]!=x:r.append(pr[r[-1]])
        r=r[::-1][1:]
    memo[k]=r;return r
def feats(p):
    s=0;F=[];ring=None
    for i,e in enumerate(p):
        x=edges[e];n=x['n']
        for k,(u,v) in enumerate(zip(n,n[1:])):
            s+=D(P[u],P[v]);t=NT.get(v,{});h=t.get('highway')
            if h=='traffic_signals' or (h=='crossing' and 'signal' in t.get('crossing','')) or (h=='crossing' and t.get('crossing') in('pelican','puffin','toucan')):F.append([s,'lights' if h=='traffic_signals' and t.get('traffic_signals') not in('pedestrian_crossing',) else 'crossing'])
            elif h=='crossing' and ('zebra' in t.get('crossing','')+t.get('crossing:markings','')+t.get('crossing_ref','')):F.append([s,'zebra'])
            elif h=='mini_roundabout':F.append([s,'mini'])
        if i+1<len(p):
            y=edges[p[i+1]];tn=turn(e,p[i+1])
            if y['ring'] and not x['ring']:F.append([s,'ROUNDABOUT'])
            if not y['ring'] and not x['ring'] and not any(abs(f[0]-s)<30 and f[1] in('lights','mini') for f in F):
                a1,b1=RANK[x['h']],RANK[y['h']];mt=any(edges[g]['w']==x['w'] or edges[g]['nm']==x['nm']!='' for g in nxt[e] if g!=p[i+1] and abs(turn(e,g))<40)
                if abs(tn)>45:
                    d='right' if tn>0 else 'left'
                    if mt:F.append([s,'right-across' if d=='right' else 'left-into'])
                    elif len(use) and len([g for g in out.get(x['n'][-1],[])])>2:F.append([s,'emerge-'+d])
    # merge near duplicates
    G=[]
    for f in F:
        if G and G[-1][1]==f[1] and f[0]-G[-1][0]<70:G[-1][0]=f[0];continue
        G.append(f)
    return G
VAL={'lights':3,'ROUNDABOUT':3,'mini':3,'crossing':2.2,'zebra':2.2,'right-across':2.5,'emerge-left':2,'emerge-right':2.2,'left-into':0}
def score(p):
    L=sum(edges[e]['L'] for e in p);tr=sum(edges[e]['L'] for e in p if traced(e));seen={};rep=0
    for e in p:
        k=tuple(edges[e]['n'])
        if k in seen:rep+=edges[e]['L']
        seen[k]=1
    F=feats(p);kinds={};last=-1e9;n=0;v=0
    for s,k in F:
        if VAL[k] and s-last>=300 and s>110 and s<L-40:
            kinds[k]=kinds.get(k,0)+1;last=s;n+=1;v+=VAL[k]/(kinds[k])
    sh=tr/L
    return min(sh,.8)*22+v*1.0+min(n,6)*.6-rep/120-abs(L-4000)/2500,L,sh,F,kinds
OUT=[]
def naming(p):
    o={};last=''
    for e in p:
        x=edges[e]
        if x['nm']:last=x['nm']
        elif x['ring']:
            if RN and x['ref'] and wlen[x['w']]<40:o[x['w']]=x['ref']
        elif not x['ring'] and wlen[x['w']]<60 or x['ref'] and not x['ring']:o[x['w']]=x['ref'] or last
    return o
def uturn(p):  # comes back out of a roundabout the way it went in
    i=1
    while i<len(p):
        if edges[p[i]]['ring'] and not edges[p[i-1]]['ring']:
            j=i
            while j<len(p) and edges[p[j]]['ring']:j+=1
            if j<len(p):
                a,b=edges[p[i-1]]['n'],edges[p[j]]['n'];d=abs((hd(pin(p[j],False),P[b[0]])-hd(P[a[-1]],pin(p[i-1],True))+540)%360-180)
                if d<50:return True
            i=j
        i+=1
    return False
best={}
rnd=random.Random(2);A=list(set(anch))
Cs=[A,tc[:120] or A]
for _ in range(TRIES):
    k=rnd.choice((1,2,2,3,3,4));w=[rnd.choice(starts)]+[rnd.choice(Cs[rnd.random()<.7]) for _ in range(k)]
    p=[w[0]];ok=True;L=0
    en=rnd.choice(starts)
    for x,y in zip(w,w[1:]+[en]):
        g=seg(x,y)
        if g is None:ok=False;break
        p+=g;L+=sum(edges[e]['L'] for e in g)
        if L>MAX:ok=False;break
    if not ok or L<MIN:continue
    key=tuple(p)
    if key in best:continue
    if NOU and uturn(p):continue
    if NEED and not NEED<= {edges[e]['nm'].lower() for e in p}:continue
    best[key]=score(p)
R=sorted(best.items(),key=lambda kv:-kv[1][0]);shown=[]
for p,(sc,L,sh,F,kinds) in R:
    S=set(p)
    if any(len(S&q)/len(S|q)>.7 for q in shown):continue
    shown.append(S)
    legs=[];s=0
    for i,e in enumerate(p):
        x=edges[e];nm='(ring)' if x['ring'] else x['nm'] or x['ref'] or x['surf']+' '+x['w']
        if legs and legs[-1][0]==nm:legs[-1][2]+=x['L'];legs[-1][3].append(e)
        else:legs.append([nm,(round(turn(p[i-1],e)) if i else 0),x['L'],[e],s,x['mph']])
        s+=x['L']
    print(f"\n== {len(shown)}: score {sc:.1f}  {round(L)} m  traced {round(sh*100)}%  {kinds}")
    print('  '+' > '.join(f"{'R ' if l[1]>45 else 'L ' if l[1]<-45 else ''}{l[0]}{'*' if l[0].lower() in TR else ''} {round(l[2])}@{round(l[4])}" for l in legs))
    print('  '+' '.join(f"{round(s)}:{k}" for s,k in F))
    th=[]
    for nm,_,LL,es,s0,_ in legs:
        if nm=='(ring)':continue
        pts=[P[q] for e in es for q in edges[e]['n']];cu=[0]
        for u,v in zip(pts,pts[1:]):cu.append(cu[-1]+D(u,v))
        m=max(1,round(LL/350))
        if LL<18:continue
        for j in range(m):
            q=cu[-1]*(j+.5)/m;i=next(i for i in range(1,len(cu)) if cu[i]>=q);t=(q-cu[i-1])/((cu[i]-cu[i-1]) or 1);th.append([round(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t),round(pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t)])
    e0=p[0];u,v=P[edges[e0]['n'][0]],P[edges[e0]['n'][-1]];print('  start heading',round(hd(u,v)%360),'through',json.dumps(th,separators=(',',':')))
    OUT.append(dict(start=[P[q] for q in edges[e0]['n']],at=[sx,sz],through=th,length=L,share=sh,name=naming(p)))
    if len(shown)>=TOP:break
if JS:json.dump(OUT,open(JS,'w'))
print(len(best),'loops tried')
