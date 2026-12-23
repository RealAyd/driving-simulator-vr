import json,glob,sys
S=''
rows=[json.loads(l) for f in glob.glob(S+sys.argv[2]) for l in open(f)]
p=sys.argv[1]+'/src/decision/kerbClear.json';k=json.load(open(p));n=0
for r in rows:
    for a in r['at']:
        have=k.setdefault(r['scene'],[])
        if not any(abs(a[0]-b[0])<.35 and abs(a[1]-b[1])<.35 for b in have):have.append(a);n+=1
k={a:k[a] for a in sorted(k) if k[a]}
open(p,'w').write('{\n'+',\n'.join(f' {json.dumps(a)}:'+json.dumps(b,separators=(',',':')) for a,b in k.items())+'\n}\n');print(p,'added',n,'total',sum(map(len,k.values())))
