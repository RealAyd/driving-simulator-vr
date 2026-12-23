# usage: mvapply.py routefile id metres pull off  (applies mv.test.ts output to the route file)
import sys,re,subprocess,os
F,i,d,a,b=sys.argv[1:6];S='tools/centres/finish'
subprocess.run(['cp',S+'/mv.test.ts.txt','tests/unit/zz-mv.test.ts'])
o=subprocess.run(['npx','vitest','run','tests/unit/zz-mv.test.ts','--disable-console-intercept'],capture_output=True,text=True,env={**os.environ,'MV':f'{i},{d},{a},{b}'}).stdout
os.remove('tests/unit/zz-mv.test.ts')
t=open(F).read();n=lambda v:rf'{re.escape(str(float(v)).removesuffix(".0"))}(?:\.0+)?'
bl=lambda c:(lambda s:(s,(re.search(r"\n    \{\n      id:'",t[s:]) or re.search(r'\n  \]',t[s:])).start()+s))(t.index(f"      id:'{c}'"))
done={}
for m in re.finditer(rf'^{i} (\S+) (.*?) ?(-?[\d.]+),(-?[\d.]+) -> (-?[\d.]+),(-?[\d.]+),([\d.]+)',o,re.M):
    c,k,x,z,X,Z,off=m.groups()
    if c in(a,b): s,e=bl(c)
    elif c=='shift0': s=t.index('shifts:');e=t.index('\n',s)
    else: continue
    k2=k or ''
    seg=t[s:e];rq=re.compile(rf'x:{n(x)},z:{n(z)}(?=,radius)' if k2.startswith('quiet') and k2[5:].isdigit() else rf'p\({n(x)}, ?{n(z)}\)')
    new=(f'x:{round(float(X))},z:{round(float(Z))}' if k2.startswith('quiet') and k2[5:].isdigit() else f'p(@{X},{Z})')
    seg2,cnt=rq.subn(new,seg);t=t[:s]+seg2+t[e:]
    if not cnt: done.setdefault('unmatched/dup',[]).append((c,k,x,z))
t=t.replace('p(@','p(');open(F,'w').write(t);print(i,d,done)
