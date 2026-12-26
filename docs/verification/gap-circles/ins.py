import json,re,glob,sys
S='/tmp/claude-0/s/176942545815/scratchpad'; root=sys.argv[1]; only=set(sys.argv[2:])
P=json.load(open(S+'/places.json')); files={}
for f in glob.glob(root+'/src/decision/routes/*.ts'):
    for m in re.finditer(r"\bid:\s*'([a-z0-9-]+-\d+)'",open(f).read()): files.setdefault(m[1],f)
n=0
for p in P:
    if only and p['set'] not in only: continue
    f=files.get(p['set']); kind='ts'
    if not f:
        f=f"{root}/content/sets/{p['set']}.json"; kind='json'
    s=open(f).read()
    m=re.search(r'''["']?\bid["']?:\s*["']%s["']'''%re.escape(p['c']),s)
    q=re.compile(r'''["']?\bquiet["']?:\s*\[''').search(s,m.end()) if m else None
    nx=re.compile(r'''["']?instructAt["']?:''').findall(s[m.end():q.start()]) if q else None
    if not q or len(nx)!=1: print('??',p['set'],p['c'],f,nx); continue
    d=0;i=q.end()-1
    while True:
        d+=(s[i]=='[')-(s[i]==']')
        if d==0: break
        i+=1
    x,z=round(p['x'],1),round(p['z'],1); g=lambda v:('%g'%v)
    body=s[q.end():i]
    known={('knaresborough-1',-754.8):(-755,-307),('knaresborough-2',117.7):(118,105)}.get((p['set'],x))
    if known: x,z=known
    if kind=='ts': c=f"{{x:{g(x)},z:{g(z)},radius:5}}"
    elif '"x"' in body: c=f'{{"x": {g(x)}, "z": {g(z)}, "radius": 5}}'
    else: c=f"[{g(x)}, {g(z)}, 5]"
    end=len(body.rstrip()); s=s[:q.end()]+body[:end]+(', ' if kind=='json' else ',')+c+body[end:]+s[i:]
    open(f,'w').write(s); n+=1
print(n,'placed')
