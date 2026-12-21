#!/usr/bin/env python3
"""Lists every Wrong and Minor row with route file:line (line of the challenge id). Writes review/ITEMS.md."""
import re,glob,os,subprocess
R=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(R)
files={}
for f in glob.glob(f'{ROOT}/src/decision/routes/*Route[0-9].ts'):
    m=re.search(r"id:'([a-z-]+-\d+)'",open(f).read())
    if m: files[m.group(1)]=f
order=open(f'{R}/routes-order.txt').read().split()
out=[]
for f in sorted(glob.glob(f'{R}/centres/*.md')):
    for s in re.split(r'(?m)^(?=## )',open(f).read()):
        m=re.match(r'## ([a-z-]+-\d+)',s)
        if not m or m.group(1).startswith('tolworth-london'): continue
        rid=m.group(1); rf=files.get(rid); src=open(rf).read().splitlines() if rf else []
        items=[]
        for line in s.splitlines():
            vm=re.search(r'\|\s*\**(Wrong|Minor)\**\s*\|',line)
            if not vm: continue
            cells=[c.strip() for c in line.strip('|').split('|')]
            where=cells[1]; cid=re.split(r'[ /]',where.strip('`'))[0].strip('`')
            ln=next((i+1 for i,l in enumerate(src) if f"id:'{cid}'" in l),None)
            loc=f"{os.path.relpath(rf,ROOT)}:{ln}" if rf and ln else (os.path.relpath(rf,ROOT) if rf else '?')
            items.append((vm.group(1),f"[{vm.group(1)}] {where} ({loc}): {cells[-1]}"))
        rv=re.search(r'Route vs evidence:\s*(.*)',s)
        if rv and not rv.group(1).startswith('OK'): items.append(('Minor',f"[Route vs evidence] {rv.group(1)}"))
        if items: out.append((order.index(rid) if rid in order else 999,rid,[t for _,t in sorted(items,key=lambda x:x[0]!='Wrong')]))
txt=[]
for _,rid,its in sorted(out): txt+= [f'### {rid}']+[f'- {t}' for t in its]+['']
open(f'{R}/ITEMS.md','w').write('\n'.join(txt))
