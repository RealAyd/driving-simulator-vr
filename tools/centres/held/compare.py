import sys;sys.path.insert(0,'/tmp/claude-0/s/718539208196/scratchpad/zz')
from h import *
B='/tmp/claude-0/s/718539208196/scratchpad/'
a=load(B+'hq/*.f0');b=load(B+(sys.argv[1] if len(sys.argv)>1 else 'hq/*.fx'))
table(a,'before');table(b,'after')
F=('t','speed','short','ahead','x','z','secs','mis','passed','closest','end')
n=0
for k in a:
    if k[2] in('0','early') and k in b:
        d={x:(a[k][x],b[k][x]) for x in F if a[k][x]!=b[k][x]}
        n+=1
        if d:print('DIFF',k,d)
print('compared as they are and early',n)
for k,g in b.items():
    if k in a and st(g)!='true' :print('NOT TRUE',k,st(g),g['ahead'],'short',g['short'],'v',g['speed'],'before',st(a[k]))
    if k in a and a[k]['passed'] and not g['passed']:print('NO PASS',k)
