# A route file written as plain JSON ("id": "crewe-1", one number a line) put in the form of the others: id:'crewe-1', p(x,z).
# The other tools here (bring_in.py, mvapply.py) read that form only. Nothing in the route changes.  usage: tidy.py <routeN.ts> ...
import json,re,sys
q=lambda s:"'"+json.dumps(s,ensure_ascii=False)[1:-1].replace('\\"','"').replace("'","\\'")+"'"
num=lambda v:json.dumps(v)
key=lambda k:k if re.fullmatch(r'[A-Za-z_]\w*',k) else q(k)
def flat(v):
    if isinstance(v,str): return v[1:] if v.startswith('\0') else q(v)
    if isinstance(v,(bool,int,float)) or v is None: return num(v)
    if isinstance(v,list): return '['+','.join(map(flat,v))+']'
    if list(v)==['x','z']: return f'p({num(v["x"])},{num(v["z"])})'
    return '{'+','.join(key(k)+':'+flat(x) for k,x in v.items())+'}'
def out(v,n,top=False):
    f=flat(v)
    if not isinstance(v,(list,dict)) or not v or (not top and len(f)+n<170 and '"id"' not in f): return f
    s=' '*(n+2);o,c=('[',']') if isinstance(v,list) else ('{','}')
    rows=[out(x,n+2,top=isinstance(x,dict) and ('stages' in x or 'rules' in x)) for x in v] if o=='[' else [key(k)+':'+out(x,n+2,top=k in('challenges','stages','place','actors')) for k,x in v.items()]
    return o+'\n'+s+(',\n'+s).join(rows)+'\n'+' '*n+c
for F in sys.argv[1:]:
    t=open(F).read();m=re.search(r'export const \w+:DecisionRoute=(\{.*\});\s*$',t,re.S)
    if not m or not re.search(r'^\s*"id": ?"',m[1],re.M): print(F,'left as it is');continue
    d=json.loads(re.sub(r'\bpts\((\w+)\)',lambda x:json.dumps('\0'+x[0]),m[1]))
    h=t[:m.start(1)]
    if 'const p=' not in h: h=re.sub(r'(const pts=.*\n)',lambda x:x[1]+'const p=(x:number,z:number):Vec2=>({x,z});\n',h,count=1)
    open(F,'w').write(h+out(d,0,True)+';\n');print(F,'tidied')
