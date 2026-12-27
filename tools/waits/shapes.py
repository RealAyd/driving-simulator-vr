# The pairs of waiting_pairs.py by shape, and whether one of the two could have gone: its body along the way it took later, against the
# other's as it stood.   python3 tools/waits/shapes.py <folder of traces>     (after shape.test.ts.txt: README.md)
import json,math,collections,sys
D=sys.argv[1].rstrip('/')+'/';P=json.load(open(D+'pairs2.json'))
for o in P:
  o['long']=o['len']>3
  o['sh']='through others' if o['kind']=='cycle' or (o['y'] and not o['direct']) else 'corner: turned across one another' if o['dh']<150 else 'face to face, parked car within 8 m' if o['park'] and o['park']['d']<=8 else 'face to face at a junction (within 12 m)' if o['junction']<=12 else 'face to face, open street'
def box(x,z,h,hl,hw):
  a=math.radians(h);f=(math.sin(a),-math.cos(a));r=(-f[1],f[0]);return [(x+f[0]*s*hl+r[0]*t*hw,z+f[1]*s*hl+r[1]*t*hw) for s,t in((1,1),(1,-1),(-1,-1),(-1,1))]
def sd(p,a,b):
  dx,dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
def inside(p,B):
  s=[(B[(i+1)%4][0]-B[i][0])*(p[1]-B[i][1])-(B[(i+1)%4][1]-B[i][1])*(p[0]-B[i][0]) for i in range(4)];return all(v>=0 for v in s) or all(v<=0 for v in s)
def gap(A,B):
  if any(inside(p,B) for p in A) or any(inside(p,A) for p in B):return -.01
  # crossing edges
  for i in range(4):
    for j in range(4):
      a,b,c,d=A[i],A[(i+1)%4],B[j],B[(j+1)%4];o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
      if o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0:return -.01
  return min(min(sd(p,B[j],B[(j+1)%4]) for p in A for j in range(4)),min(sd(p,A[j],A[(j+1)%4]) for p in B for j in range(4)))
def way(tr,t,get,reach=22):
  out=[];run=0;last=None
  for h in tr:
    if h['t']<t:continue
    q=get(h)
    if q is None:break
    if last:
      d=math.hypot(q[0]-last[0],q[1]-last[1])
      if d<.15:continue
      a=math.radians(q[2])
      if (q[0]-last[0])*math.sin(a)-(q[1]-last[1])*math.cos(a)<0:last=q;continue # backing
      run+=d
    out.append(q);last=q
    if run>reach:break
  return out,run
G=collections.defaultdict(collections.Counter)
for o in P:
  tr=json.load(open(D+f"{o['r']}-{o['p']}.trace.json"));mid=o['t']+o['s']/2
  h=min(tr,key=lambda h:abs(h['t']-mid));c=next((c for c in h['tr'] if c[0]==o['X']),None);L=h['car']
  if not c:o['could']='?';continue
  lw,lr=way(tr,mid,lambda k:(k['car'][0],k['car'][1],k['car'][3]))
  xw,xr=way(tr,mid,lambda k:next(((q[1],q[2],q[3]) for q in k['tr'] if q[0]==o['X']),None))
  X=box(c[1],c[2],c[3],c[5],c[6]);M=box(L[0],L[1],L[3],2.15,.9)
  a=min((gap(box(*q,2.15,.9),X) for q in lw),default=None) if lr>12 else None
  b=min((gap(box(*q,c[5],c[6]),M) for q in xw),default=None) if xr>12 else None
  o['lg'],o['xg']=a and round(a,2),b and round(b,2)
  k=('?' if a is None else 'learner could' if a>=.25 else 'learner could just' if a>=.1 else 'learner not')+' / '+('?' if b is None else 'it could' if b>=.25 else 'it could just' if b>=.1 else 'it not')
  o['could']=k;
print('| Shape | Pairs | Seconds | Longest | Drives | Sets | Long vehicles | Taken away | Learner had .25 m or more |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
def row(n,l):print(f"| {n} | {len(l)} | {sum(o['s'] for o in l):.0f} | {max(o['s'] for o in l):.0f} | {len({(o['r'],o['p']) for o in l})} | {len({o['r'] for o in l})} | {sum(o['long'] for o in l)} | {sum(o['end']=='taken away' for o in l)} | {sum((o.get('lg') or -1)>=.25 for o in l)} |")
by=collections.defaultdict(list)
for o in P:by[o['sh']].append(o)
for n,l in sorted(by.items(),key=lambda x:-sum(o['s'] for o in x[1])):row(n,l)
row('All',P)
if '--list' in sys.argv:
  for o in sorted(P,key=lambda o:(o['sh'],-o['s'])):print(f"- {o['sh']}: {o['r']} p{o['p']}, {o['t']:.0f} s, {o['s']:.0f} s, ({o['L'][0]:.0f}, {o['L'][1]:.0f}), {o.get('road') or 'no name'}, {o['X']} ({o['kind']}), room for the learner {o.get('lg')}, for it {o.get('xg')}, {o['end']}")
