# corners.py: junction corners sharper than 75 degrees, where the two pavements (each a strip square to its own road, buildWorld.ts:241-249) do not meet and
# a kite of bare grass shows at the kerb. The strip stops where its outer edge comes within .2 m of the other carriageway: s0=(.2+pw*cos t)/sin t; area s0^2*tan(t/2).
import json,gzip,math,collections
G='/tmp/claude-0/s/663532355912/scratchpad/gal';W='/home/user/cyc-wt/public/scenes/'
plan=json.load(open(G+'/plan.json'));paths=json.load(open(G+'/paths.json'));out=[];tot=0;allc=0
for e in plan:
    L=json.loads(gzip.open(W+e['scene']+'.json.gz').read())['location'];N=collections.defaultdict(list)
    for r in L['roads']:
        c=[(p['x'],p['z']) for p in r['centreline']];h=r['lanes']['width']*r['lanes']['count']/2;pw=r.get('pavementWidth',0)
        for i,p in enumerate(c):
            k=(round(p[0],1),round(p[1],1))
            for q in ([c[i-1]] if i else [])+([c[i+1]] if i<len(c)-1 else []):
                if math.dist(p,q)>.3:N[k].append((math.atan2(q[1]-p[1],q[0]-p[0]),h,pw,r['id'],r.get('name')))
    way=[(p[0],p[1]) for p in paths[e['route']]];cell={(int(x//25),int(z//25)) for x,z in way};n=near=0;big=[]
    for (x,z),arms in N.items():
        if len({a[3] for a in arms})<2 or len(arms)<3:continue
        arms.sort();m=len(arms)
        for i in range(m):
            a,b=arms[i],arms[(i+1)%m];t=(b[0]-a[0])%(2*math.pi)
            if t<.17 or t>math.pi:continue
            allc+=1
            pw=min(a[2],b[2])
            if pw<=.5 or t>math.radians(75) or t<math.radians(30):continue
            s=(.2+pw*math.cos(t))/math.sin(t);area=s*s*math.tan(t/2)
            if area<.5:continue
            n+=1;c=any((int(x//25)+i,int(z//25)+j) in cell for i in(-1,0,1) for j in(-1,0,1));near+=c
            # where the two kerb lines meet
            ux,uz=math.cos(a[0]),math.sin(a[0]);k=(b[1]+a[1]*math.cos(t))/math.sin(t);px,pz=x+ux*k-uz*a[1],z+uz*k+ux*a[1]
            big.append((round(area,1),round(math.degrees(t)),a[4] or a[3],b[4] or b[3],round(px,1),round(pz,1),bool(c)))
    big.sort(key=lambda b:-b[0]);out.append((e['route'],n,near,big[:5]));tot+=n
json.dump(out,open(G+'/corners.json','w'));print('corners',allc,'sharp with a gap of .5 m2 or more',tot,'places',sum(1 for o in out if o[1]),'by the way (25 m)',sum(o[2] for o in out),sum(1 for o in out if o[2]))
for r in('camborne-1','bangor-1'):print([o for o in out if o[0]==r])
