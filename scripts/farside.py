# farside.py: gaps in the pavement on the far side of a T-junction (opposite the side road). buildWorld.ts:243-247 drops a pavement sample when its inner
# edge (.2 m from the kerb) is within .2 m of another road's carriageway; a side road ends on the main road's centreline, so when it is as wide as the main
# road its rounded end reaches the far kerb, and the sample opposite is dropped: a gap of two sample steps (2 m) or more, bare ground, no kerb.
import json,gzip,math,collections
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));paths=json.load(open(G+'/paths.json'));out=[];T=0;big=[]
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];R=L['roads'];J=[(j['position']['x'],j['position']['z'],j['radius']) for j in L['junctions']]
    inner=collections.defaultdict(list);ends=collections.defaultdict(list)
    for i,r in enumerate(R):
        c=[(p['x'],p['z']) for p in r['centreline']]
        for k,p in enumerate(c):(ends if k in(0,len(c)-1) else inner)[(round(p[0],1),round(p[1],1))].append((i,k))
    half=[r['lanes']['width']*r['lanes']['count']/2 for r in R]
    way=paths[e['route']];cell={(int(p[0]//12),int(p[1]//12)) for p in way};n=near=t=0;ex=[]
    for key,ms in inner.items():
        ss=ends.get(key)
        if not ss or len(ms)!=1:continue
        if any(math.hypot(key[0]-a,key[1]-b)<=q+3 for a,b,q in J):continue
        m,k=ms[0];M=R[m]
        if M.get('pavementWidth',0)<=0:continue
        c=[(p['x'],p['z']) for p in M['centreline']];a,b=c[k-1],c[k+1];l=math.dist(a,b) or 1;ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l;rx,rz=-uz,ux
        sides=set()
        for s,q in ss:
            d=R[s]['centreline'];o=d[1] if q==0 else d[-2];v=(o['x']-c[k][0])*rx+(o['z']-c[k][1])*rz;sides.add(1 if v>0 else -1)
        if len(sides)!=1:continue
        t+=1;w=max(half[s] for s,_ in ss)
        if w+1e-6<half[m]:continue
        # how long the gap is: samples 1 m apart, dropped while the inner edge is within w+.2 of the side road's end
        g=2*(math.floor(math.sqrt(max(0,(w+.2)**2-(half[m]+.2)**2)))+1);n+=1
        c1=(int(key[0]//12),int(key[1]//12)) in cell;near+=c1
        ex.append((g,M.get('name') or M['id'],R[ss[0][0]].get('name') or R[ss[0][0]]['id'],key[0],key[1],c1))
    T+=t;out.append((e['route'],t,n,near));big+=[(x,e['route']) for x in ex]
json.dump([out,big],open(G+'/farside.json','w'));print('T-junctions',T,'with a gap',sum(o[2] for o in out),'places',sum(1 for o in out if o[2]),'on a learner\'s way',sum(o[3] for o in out),sum(1 for o in out if o[3]))
print(collections.Counter(b[0][0] for b in big).most_common(8))
print([b for b in big if b[1]=='cardigan-1' and abs(b[0][3]-682)<40 and abs(b[0][4]+413)<40])
for r in('doncaster-1','cookstown-1','crieff-1','airdrie-1'):print(r,[b[0] for b in big if b[1]==r and b[0][5]][:5])
