# Every pair waiting for each other over 8 s: the learner held by an everyday vehicle whose own reason is the learner (or behind/waiting for one whose reason is).
import json,glob,math,re,os,sys,collections
#   python3 tools/waits/waiting_pairs.py <folder of traces> [--narrow=<narrow_roads.mjs --json file>]     (README.md)
D=sys.argv[1].rstrip('/')+'/';narrow=next((a[9:] for a in sys.argv if a.startswith('--narrow=')),None)
cars=collections.defaultdict(set)
for p in json.load(open(narrow)) if narrow else []:
  for c in p['cars']:cars[p['route']].add((c['x'],c['z'],p['road']))
out=[]
def tid(held):
  m=re.search(r'traffic-\d+',held or '');return m[0] if m else None
def ends(w):return re.search(r'(traffic-\d+)',w or '')
for f in sorted(glob.glob(D+'*.trace.json')):
  r,seed=re.match(r'(.+)-([^-]+)\.trace',os.path.basename(f)).groups();H=json.load(open(f));runs=[];cur=None
  for i,h in enumerate(H):
    x=tid(h['held']);link=None
    if x and h['car'][2]<.15:
      c=next((c for c in h['tr'] if c[0]==x),None);w=h['why'].get(x) or '';seen=[x];y=x
      while c and 'learner' not in w and ends(w) and ends(w)[1] not in seen and len(seen)<6:
        y=ends(w)[1];seen.append(y);w=h['why'].get(y) or ''
      if c and 'learner' in w:link=(x,y,len(seen)-1)
    if h['held']=='backing to make room' and cur:link=(cur['x'],cur['y'],cur['n'])
    if link and cur and cur['x']==link[0]:cur['last']=i;cur['hs'].append(i);cur['direct']+=link[2]==0;cur['y']=link[1]
    elif link:
      if cur:runs.append(cur)
      cur=dict(x=link[0],y=link[1],n=link[2],first=i,last=i,hs=[i],direct=int(link[2]==0))
    elif cur and h['t']-H[cur['last']]['t']>2:runs.append(cur);cur=None
  if cur:runs.append(cur)
  for u in runs:
    a,b=H[u['first']],H[u['last']];s=b['t']-a['t']
    if s<8:continue
    mid=H[u['hs'][len(u['hs'])//2]];pos=lambda h,k:next((c for c in h['tr'] if c[0]==k),None)
    c=pos(mid,u['x']);L=mid['car']
    whys=collections.Counter(H[i]['why'].get(u['x']) for i in u['hs']);helds=collections.Counter(H[i]['held'] for i in u['hs'])
    # how it ends, within 6 s after: taken away, the learner goes, they go by
    e=H[min(len(H)-1,u['last']+1)];gone=None
    for h in H[u['last']:u['last']+40]:
      if not pos(h,u['x']):gone=h;break
    first=lambda k:pos(a,k);lb=any(H[i]['held']=='backing to make room' for i in range(u['first'],min(len(H),u['last']+12)))
    q=[pos(H[i],u['x']) for i in u['hs']];q=[z for z in q if z]
    back=0
    for z,z2 in zip(q,q[1:]):
      hd=math.radians(z[3]);d=(z2[1]-z[1])*math.sin(hd)-(z2[2]-z[2])*math.cos(hd)
      if d<0:back-=d
    j=min(len(H)-1,u['last']+24);l2=H[j]['car'];lm=math.hypot(l2[0]-b['car'][0],l2[1]-b['car'][1])
    pz=pos(H[j],u['x']);zb=pos(b,u['x']);tm=math.hypot(pz[1]-zb[1],pz[2]-zb[2]) if pz and zb else None
    end='taken away' if gone and gone['t']-b['t']<1.5 else 'learner backs' if lb else 'learner goes' if lm>2 and (tm is None or tm<2) else 'both go' if lm>2 else 'it goes by' if tm and tm>2 else 'still' 
    near=sorted((math.hypot(L[0]-k[0],L[1]-k[1]),k) for k in cars[r])[:1]
    dh=abs((c[3]-L[3]+180)%360-180)
    out.append(dict(r=r,p=seed,t=a['t'],s=round(s,1),L=L,X=u['x'],xp=c[1:5],kind=c[7] if len(c)>7 else '',len=c[5],y=u['y'] if u['y']!=u['x'] else '',direct=round(u['direct']/len(u['hs']),2),dh=round(dh),dist=round(math.hypot(L[0]-c[1],L[1]-c[2]),1),why=whys.most_common(3),held=helds.most_common(2),end=end,itbacks=round(back,1),parked=(round(near[0][0]),near[0][1]) if near else None))
json.dump(out,open(D+'pairs.json','w'))
for o in sorted(out,key=lambda o:-o['s']):print(o['r'],'p'+o['p'],f"{o['t']:.0f}s",f"{o['s']}s",'L',o['L'],o['X'],o['kind'],o['xp'],'via '+o['y'] if o['y'] else '',f"dh{o['dh']} d{o['dist']}",[f"{w}:{n}" for w,n in o['why']],[f"{w}:{n}" for w,n in o['held']],o['end'],f"backs {o['itbacks']}m",'parked',o['parked'])
print(len(out),'pairs',round(sum(o['s'] for o in out)),'s')
